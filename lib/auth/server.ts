import "server-only";

import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { Resend } from "resend";
import * as Sentry from "@sentry/nextjs";

import { captureServer } from "@/lib/analytics/posthog-server";
import { verifyRecaptcha } from "@/lib/captcha/verify";
import { db } from "@/lib/db";
import { account, session, user, verification } from "@/lib/db/schema";
import {
  renderResetPasswordEmail,
  renderVerifyEmail,
} from "@/lib/emails/render";
import { senderAddress } from "@/lib/emails/sender";
import { event } from "@/lib/log/logger";
import { LEGACY_ORIGINS } from "@/lib/legacy-domain";
import { siteUrl } from "@/lib/utils";

import { dropUnprovenPassword, verifyAfterReset } from "./ownership";
import { PASSWORD_LENGTH } from "./password";
import { createRateLimitStore } from "./rate-limit";
import {
  createSignUpGate,
  isAppClaim,
  SIGN_UP_PATH,
  signUpRateRule,
} from "./sign-up-gate";

/**
 * Hardcoded rate-limit caps — no `.env` plumbing required for a deploy.
 * Edit + commit to bump temporarily (e.g. during prod pen-testing of signup).
 * Values follow Better Auth's `(window in seconds, max requests)` shape.
 *
 * Every limit is per IP. The custom rules count in the `rate_limit` table, so
 * they hold across serverless instances and cold starts; `default` (every
 * other route, `/get-session` on each page view included) counts per instance
 * in memory. See `createRateLimitStore`.
 */
const RATE_LIMITS = {
  signup: { window: 60 * 60, max: 3 }, // 3 signups / hour / IP
  // A sign-up that claims to be the app skips the captcha (`isAppClaim`), and
  // any script can make that claim, so it gets a tighter cap. Both rules count
  // in one per-IP bucket, so they share a window: a longer app window would be
  // reset by a single (captcha-refused) web request after an hour.
  signupApp: { window: 60 * 60, max: 1 }, // 1 signup / hour / IP
  signin: { window: 60 * 5, max: 10 }, // 10 signins / 5min / IP
  forgot: { window: 60 * 60, max: 3 }, // 3 forgot-password / hour / IP
  resendVerify: { window: 60 * 60, max: 3 }, // 3 verification resends / hour / IP
  reset: { window: 60 * 60, max: 5 }, // 5 resets / hour / IP
  verify: { window: 60 * 60, max: 10 }, // 10 verify-email clicks / hour / IP
  default: { window: 60, max: 100 }, // any other auth route
} as const;

/** How long a verification or reset link works. Set on both Better Auth
 * options (its default is the same hour) so the emails' copy can't drift. */
const EMAIL_LINK_TTL = { seconds: 60 * 60, label: "1 hour" } as const;

/** Args for the auth-email helpers. Better Auth passes the whole user, but
 * the emails use only the address: the display name is whatever the sign-up
 * form was sent, and putting it in a mail to the address makes the form a
 * spam relay (sign a victim up with an ad as the name). */
type SendAuthEmailArgs = {
  user: { email: string };
  url: string;
};

/**
 * Send a transactional email via Resend. **Never throws** — failures are
 * logged with a stable `[auth]` prefix so we can grep Vercel logs after a
 * "the user didn't get the email" report. Better Auth swallows the throw
 * anyway (the user row is already committed), so propagating only promises
 * silent drops; an explicit log line is the only way to find the missing
 * message later.
 *
 * Returns `{ ok, id, error }` so the caller can attach the Resend `id` to
 * PostHog / structured logs without re-deriving it.
 */
const deliverAuthEmail = async (
  args: SendAuthEmailArgs,
  rendered: { html: string; text: string },
  subject: string,
  fromOverride: string,
  missingKeyLog: string,
): Promise<{ ok: boolean; id?: string; error?: string }> => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    event.error("auth.email.send-skipped", {
      reason: "RESEND_API_KEY_missing",
      kind: missingKeyLog,
      to: args.user.email,
      subject,
    });
    return { ok: false, error: "RESEND_API_KEY not configured" };
  }
  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: fromOverride,
    to: args.user.email,
    subject,
    html: rendered.html,
    text: rendered.text,
  });
  if (error) {
    event.error("auth.email.send-failed", {
      subject,
      to: args.user.email,
      from: fromOverride,
      resendError: error.message,
    });
    // Surface to Sentry so the failure is visible in the dashboard; the
    // toast/console-log isn't enough when you can't repro the user's path.
    Sentry.captureException(
      new Error(`auth email send failed: ${error.message}`),
      {
        tags: { flow: "auth.email", subject },
        extra: { to: args.user.email, from: fromOverride },
      },
    );
    return { ok: false, error: error.message };
  }
  if (data?.id) {
    event.info("auth.email.send-ok", {
      subject,
      to: args.user.email,
      from: fromOverride,
      resendId: data.id,
    });
    return { ok: true, id: data.id };
  }
  event.warn("auth.email.send-ok-but-no-data", {
    subject,
    to: args.user.email,
    from: fromOverride,
  });
  return { ok: false, error: "no data returned" };
};

/**
 * Verification email for a freshly-created account. Better Auth invokes this
 * from `databaseHooks.user.create.after` once the row exists with
 * `emailVerified: false`. `deliverAuthEmail` never throws — failures land in
 * Vercel logs under `[auth] send-failed` so we can debug "user didn't get
 * the email" reports without having to ask the user to dig through their
 * inbox tab.
 */
const sendVerificationEmail = async ({
  user: target,
  url,
}: SendAuthEmailArgs): Promise<void> => {
  if (process.env.NODE_ENV !== "production") {
    event.info("auth.email.verify-link", {
      env: process.env.NODE_ENV ?? "dev",
      to: target.email,
      url,
    });
  }
  const rendered = await renderVerifyEmail({
    url,
    expiresIn: EMAIL_LINK_TTL.label,
  });
  await deliverAuthEmail(
    { user: target, url },
    rendered,
    "Confirm your Metri email",
    senderAddress(),
    "verification email not sent",
  );
};

/**
 * Password-reset email. `deliverAuthEmail` logs failures instead of throwing,
 * keeping this handler symmetric with the verification path so debug logs
 * live in the same `[auth]` namespace.
 */
const sendResetPassword = async ({
  user: target,
  url,
}: SendAuthEmailArgs): Promise<void> => {
  if (process.env.NODE_ENV !== "production") {
    event.info("auth.email.reset-link", {
      env: process.env.NODE_ENV ?? "dev",
      to: target.email,
      url,
    });
  }
  const rendered = await renderResetPasswordEmail({
    url,
    expiresIn: EMAIL_LINK_TTL.label,
  });
  await deliverAuthEmail(
    { user: target, url },
    rendered,
    "Reset your Metri password",
    senderAddress(),
    "password-reset email not sent",
  );
};

const socialProviders: NonNullable<
  Parameters<typeof betterAuth>[0]["socialProviders"]
> = {};

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  socialProviders.github = {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
  };
}
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

/**
 * Origins allowed to call the auth API. Better Auth rejects untrusted Origins;
 * we list apex + `www` (the canonical 301 between them is what originally broke
 * sign-in), localhost in dev, and any comma-separated
 * `BETTER_AUTH_TRUSTED_ORIGINS` overrides.
 */
const trustedOrigins = (() => {
  const origins = new Set<string>();
  try {
    const { protocol, host } = new URL(siteUrl);
    const apex = host.replace(/^www\./, "");
    origins.add(`${protocol}//${apex}`);
    origins.add(`${protocol}//www.${apex}`);
  } catch {}
  // The old domain still serves the API to app builds that call it.
  for (const origin of LEGACY_ORIGINS) origins.add(origin);
  for (const raw of process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",") ?? []) {
    const origin = raw.trim().replace(/\/$/, "");
    if (origin) origins.add(origin);
  }
  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
  }
  // Metri mobile (Expo) app scheme — the @better-auth/expo client identifies
  // itself with this Origin; without it the server rejects native requests.
  origins.add("metri://");
  return [...origins];
})();

/**
 * Cookie domain for cross-subdomain sessions. Returns `.apex` (e.g.
 * `.metrifitness.com`) so the session cookie flows across the apex↔www 308.
 * Null on localhost / raw IPs where a Domain attr would break dev cookies.
 */
const cookieDomain = (() => {
  try {
    const host = new URL(siteUrl).hostname;
    if (host === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(host)) return null;
    return `.${host.replace(/^www\./, "")}`;
  } catch {
    return null;
  }
})();

/**
 * Before-hook: reCAPTCHA and the name check on `/sign-up/email` (see
 * `createSignUpGate`). Sign-in stays captcha-free so returning users aren't
 * slowed, and friction lands on the surface that's actually being spammed.
 */
const beforeAuthHook = createSignUpGate({ verifyCaptcha: verifyRecaptcha });

/**
 * The custom rules, by path. Their counts live in the `rate_limit` table
 * (`createRateLimitStore`), shared by every instance.
 */
const RATE_RULES = {
  [SIGN_UP_PATH]: signUpRateRule({
    web: RATE_LIMITS.signup,
    app: RATE_LIMITS.signupApp,
  }),
  "/sign-in/email": RATE_LIMITS.signin,
  // Better Auth 1.6's forgot-password endpoint (there is no
  // `/forget-password`): both resend paths carry an email to any address.
  "/request-password-reset": RATE_LIMITS.forgot,
  "/send-verification-email": RATE_LIMITS.resendVerify,
  "/reset-password": RATE_LIMITS.reset,
  "/verify-email": RATE_LIMITS.verify,
};

/** The longest window of any rule: how long a shared count is kept. */
const LONGEST_WINDOW = Math.max(
  ...Object.values(RATE_LIMITS).map((rule) => rule.window),
);

/**
 * Better Auth server config (Drizzle/Neon). Builds without env vars; sign-in
 * works once `BETTER_AUTH_SECRET` + `DATABASE_URL` are set. OAuth providers
 * turn on only when their client id/secret pair is present.
 *
 * A factory so a test can stand up a second instance on the same database, as
 * a second serverless instance would be; the app uses the one `auth` below.
 * Each instance has its own in-memory rate counts.
 */
export const createAuth = () =>
  betterAuth({
    baseURL: siteUrl,
    trustedOrigins,
    // Lets the Metri Expo app authenticate: rewrites the Origin from the
    // `expo-origin` header and appends the session cookie to native-scheme
    // (metri://) redirects so the mobile client can store it in SecureStore.
    plugins: [expo()],
    // Off over HTTP only (`auth.api.updateUser` still works): it lets any
    // signed-in client write its own `name` and `image`, around the name rules
    // and the server-resolved photo. Neither the site nor the app calls it; the
    // site's settings use server actions and the app uses /api/profile.
    disabledPaths: ["/update-user"],
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user, session, account, verification },
    }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      // Better Auth's defaults, set here so the web fields can mirror them.
      minPasswordLength: PASSWORD_LENGTH.min,
      maxPasswordLength: PASSWORD_LENGTH.max,
      sendResetPassword,
      resetPasswordTokenExpiresIn: EMAIL_LINK_TTL.seconds,
      // The reset link proved the inbox, so the address counts as verified.
      onPasswordReset: async ({ user: target }) => {
        await verifyAfterReset(target);
      },
    },
    emailVerification: {
      sendVerificationEmail,
      autoSignInAfterVerification: true,
      expiresIn: EMAIL_LINK_TTL.seconds,
    },
    session: {
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    socialProviders,
    account: {
      accountLinking: {
        enabled: true,
        // No `trustedProviders`: a link needs Google or GitHub to vouch for the
        // address (`emailVerified`), so an account there holding someone's
        // email unconfirmed can't be linked into theirs. Real accounts on both
        // have it confirmed.
        // Link to an unverified local account too: the owner of an address a
        // squatter signed up first gets in with Google or GitHub instead of
        // `account_not_linked`, and `dropUnprovenPassword` (below) removes the
        // squatter's password before the link.
        requireLocalEmailVerified: false,
        // A link never overwrites the name or photo someone chose (or chose not
        // to have); settings offer a linked provider's photo instead.
        updateUserInfoOnLink: false,
      },
    },
    // Share the session cookie across apex + www so the canonical 308 between them never drops the session.
    ...(cookieDomain && {
      advanced: {
        crossSubDomainCookies: { enabled: true, domain: cookieDomain },
      },
    }),
    user: {
      additionalFields: {
        role: { type: "string", input: false, required: false },
        // Denormalized entitlement, surfaced on the session for fast client reads.
        // `input: false` → only the DB/admin can set it, never the client.
        plan: { type: "string", input: false, required: false },
      },
    },
    // `BETTER_AUTH_RATE_LIMIT_ENABLED=false` is the one kill switch.
    rateLimit: {
      enabled: process.env.BETTER_AUTH_RATE_LIMIT_ENABLED !== "false",
      window: RATE_LIMITS.default.window,
      max: RATE_LIMITS.default.max,
      customRules: RATE_RULES,
      customStorage: createRateLimitStore({
        shared: Object.keys(RATE_RULES),
        retainSeconds: LONGEST_WINDOW,
      }),
    },
    hooks: {
      before: beforeAuthHook,
    },
    databaseHooks: {
      user: {
        create: {
          // Funnel's final step — fires once per new account. Captured server-side so email + social signups count uniformly; `method` is a best-effort read of the endpoint path (`/callback/<provider>` vs email).
          after: async (newUser, context) => {
            const path = (context as { path?: string } | null)?.path ?? "";
            const method = path.includes("callback")
              ? (path.split("/").pop() ?? "social")
              : "email";
            // For an email sign-up, which client says it sent it: "app" skipped
            // the captcha on the strength of a header (`isAppClaim`), "web"
            // passed it.
            const headers = context?.request?.headers;
            await captureServer(newUser.id, "signup_completed", {
              method,
              ...(method === "email" && {
                client: headers && isAppClaim(headers) ? "app" : "web",
              }),
            });
          },
        },
        // A deletion Better Auth runs itself (its `deleteUser`, off today, or
        // an admin plugin) takes the uploaded photo too, as the admin delete
        // and the purges do. Best-effort: `removeAvatar` logs a failure and
        // never throws. Imported on use, so the S3 SDK loads only here.
        delete: {
          after: async (deleted) => {
            const { removeAvatar } = await import("@/lib/storage/avatar");
            await removeAvatar(deleted.id);
          },
        },
      },
      account: {
        create: {
          // Google/GitHub linking to an unverified account: drop the password
          // a squatter may have set before the link verifies the address.
          before: async (linked) => {
            await dropUnprovenPassword(linked);
          },
        },
      },
    },
  });

export const auth = createAuth();
