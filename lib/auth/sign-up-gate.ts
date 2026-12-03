import { APIError, createAuthMiddleware } from "better-auth/api";

import type { verifyRecaptcha } from "@/lib/captcha/verify";
import { event } from "@/lib/log/logger";

import { checkDisplayName } from "./display-name";

/** The Origin the Metri app's `expo()` client sends in its `expo-origin` header
 * (`Linking.createURL` on the `metri` scheme). */
const APP_ORIGIN = "metri://";

export const SIGN_UP_PATH = "/sign-up/email";

/** The reCAPTCHA action the web sign-up form runs (`executeRecaptcha("signup")`). */
const SIGN_UP_CAPTCHA_ACTION = "signup";

/**
 * Whether a request claims to come from the Metri app, the only client that
 * signs up without reCAPTCHA (it cannot run Google's browser script).
 *
 * The claim is the `expo-origin` header, and any HTTP client can send it, so
 * this is a filter, not a proof: a script that sends it gets past. What it does
 * stop is a browser posing as the app. A browser always sends an `Origin` with
 * a POST and `Sec-Fetch-*` metadata that page script cannot remove; the app's
 * native fetch sends neither, and the `expo()` plugin copies `expo-origin` into
 * `Origin` only when there is none. So a web `Origin`, or fetch metadata, means
 * a browser (a headless one driving the real form, say) claiming to be the app,
 * and it goes through the captcha like any other browser.
 */
export const isAppClaim = (headers: Headers): boolean => {
  const expoOrigin = headers.get("expo-origin");
  if (!expoOrigin?.startsWith(APP_ORIGIN)) return false;
  const origin = headers.get("origin");
  if (origin && origin !== expoOrigin) return false;
  return !(
    headers.has("sec-fetch-site") ||
    headers.has("sec-fetch-mode") ||
    headers.has("sec-fetch-dest")
  );
};

/** Better Auth's rate rule: at most `max` requests per `window` seconds. */
type RateRule = { window: number; max: number };

/** The sign-up rate rule for a request: stricter for one that claims to be the
 * app, since it skips the captcha. Both count against the same per-IP bucket. */
export const signUpRateRule =
  (rules: { web: RateRule; app: RateRule }) =>
  (request: Request): RateRule =>
    isAppClaim(request.headers) ? rules.app : rules.web;

/** Return the trimmed name to store, or throw a code the web form maps
 * (`authErrorMessage`) and so does the app, which runs the same rules first
 * (`src/features/auth/display-name.ts` there). */
const acceptName = (raw: unknown, email?: unknown): string => {
  const checked = checkDisplayName(raw, email);
  if (checked.ok) return checked.name;
  throw new APIError("BAD_REQUEST", {
    code: checked.problem === "too_long" ? "NAME_TOO_LONG" : "INVALID_NAME",
    message: `invalid name: ${checked.problem}`,
  });
};

type VerifyCaptcha = typeof verifyRecaptcha;

const requireCaptcha = async (request: Request, verify: VerifyCaptcha) => {
  if (isAppClaim(request.headers)) {
    // No captcha to check: leave a trace so the logs show how many sign-ups
    // ride this path, and from what clients.
    event.info("auth.signup.app-claimed", {
      ua: request.headers.get("user-agent")?.slice(0, 160) ?? null,
      country: request.headers.get("x-vercel-ip-country"),
    });
    return;
  }
  const result = await verify(request.headers.get("x-recaptcha-token"), {
    expectedAction: SIGN_UP_CAPTCHA_ACTION,
  });
  if (!result.ok) {
    throw new APIError("FORBIDDEN", {
      // `code` reaches the client as `error.code`; authErrorMessage maps it.
      code: "captcha_failed",
      message: `captcha_failed: ${result.reason}`,
    });
  }
};

/**
 * Better Auth before-hook for `/sign-up/email`: reCAPTCHA first (only for a
 * request from the network, and not for one that passes `isAppClaim`), then
 * the name, which is stored trimmed. Both run before Better Auth looks the
 * address up, so a refusal says nothing about whether the address has an
 * account. (A name changed later goes through account settings, which run the
 * same check; `/update-user` is off over HTTP.)
 *
 * Short-circuit by THROWING `APIError`, never by returning a `Response`: the
 * hook runner reads `.response` off the return value, so a raw `Response` is
 * dropped and the request goes ahead. A returned `{ context }` is merged into
 * the request, which is how the trimmed name replaces the one sent.
 */
export const createSignUpGate = ({
  verifyCaptcha,
}: {
  verifyCaptcha: VerifyCaptcha;
}) =>
  createAuthMiddleware(async (ctx) => {
    if (ctx.path !== SIGN_UP_PATH) return;
    const body = (ctx.body ?? {}) as Record<string, unknown>;
    if (ctx.request) await requireCaptcha(ctx.request, verifyCaptcha);
    return {
      context: { body: { ...body, name: acceptName(body.name, body.email) } },
    };
  });
