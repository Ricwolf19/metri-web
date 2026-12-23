import { eq, sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "@/lib/db";
import { account, rateLimit, user } from "@/lib/db/schema";

import { auth, createAuth } from "./server";

/**
 * The real Better Auth config from server.ts, driven over HTTP the way the web
 * form and the app call it: real SQL on PGlite, Resend, PostHog and Sentry
 * stubbed, Google's siteverify faked. It holds the sign-up hardening together:
 * the captcha gate and its app exemption, the name rules, the password
 * length, the rate limits (shared by every instance through the database),
 * emails that carry no name, and what proving the inbox does to a squatted
 * account.
 */

const { mail, events } = vi.hoisted(() => {
  process.env.BETTER_AUTH_SECRET = "test-secret-0123456789-abcdefghij-klmnop";
  process.env.RESEND_API_KEY = "re_test";
  process.env.RECAPTCHA_SECRET_KEY = "captcha-secret";
  return {
    mail: [] as Array<{
      to: string;
      subject: string;
      html: string;
      text: string;
    }>,
    events: [] as Array<{ event: string; props: Record<string, unknown> }>,
  };
});

vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: async (message: (typeof mail)[number]) => {
        mail.push(message);
        return { data: { id: `re_${mail.length}` }, error: null };
      },
    };
  },
}));

vi.mock("@sentry/nextjs", () => ({ captureException: () => undefined }));

// The bucket: whose uploaded photo a deletion asked to remove.
const storage = vi.hoisted(() => ({
  removeAvatar: vi.fn<(userId: string) => Promise<boolean>>(async () => true),
}));
vi.mock("@/lib/storage/avatar", () => storage);

vi.mock("@/lib/analytics/posthog-server", () => ({
  captureServer: async (
    _id: string,
    event: string,
    props: Record<string, unknown>,
  ) => {
    events.push({ event, props });
  },
}));

vi.mock("@/lib/db", async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const schema = await import("@/lib/db/schema");
  const client = new PGlite();
  await client.exec(`
    create table "user" (
      "id" text primary key,
      "name" text not null,
      "email" text not null unique,
      "email_verified" boolean default false not null,
      "image" text,
      "role" text default 'user' not null,
      "plan" text default 'free' not null,
      "release_emails" boolean default true not null,
      "monthly_report_emails" boolean,
      "news_emails" boolean,
      "created_at" timestamp default now() not null,
      "updated_at" timestamp default now() not null
    );
    create table "session" (
      "id" text primary key,
      "expires_at" timestamp not null,
      "token" text not null unique,
      "ip_address" text,
      "user_agent" text,
      "user_id" text not null references "user"("id") on delete cascade,
      "created_at" timestamp default now() not null,
      "updated_at" timestamp default now() not null
    );
    create table "account" (
      "id" text primary key,
      "account_id" text not null,
      "provider_id" text not null,
      "user_id" text not null references "user"("id") on delete cascade,
      "access_token" text,
      "refresh_token" text,
      "id_token" text,
      "access_token_expires_at" timestamp,
      "refresh_token_expires_at" timestamp,
      "scope" text,
      "password" text,
      "created_at" timestamp default now() not null,
      "updated_at" timestamp default now() not null
    );
    create table "verification" (
      "id" text primary key,
      "identifier" text not null,
      "value" text not null,
      "expires_at" timestamp not null,
      "created_at" timestamp default now() not null,
      "updated_at" timestamp default now() not null
    );
    create table "rate_limit" (
      "id" text primary key,
      "key" text not null unique,
      "count" integer not null,
      "last_request" bigint not null
    );
  `);
  return { db: drizzle(client, { schema }) };
});

// Google's siteverify: the token names the answer.
const realFetch = globalThis.fetch;
vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input instanceof Request ? input.url : input);
  if (!url.startsWith("https://www.google.com/recaptcha/")) {
    return realFetch(input, init);
  }
  const token = new URLSearchParams(String(init?.body)).get("response");
  const verdicts: Record<string, object> = {
    human: { success: true, score: 0.9, action: "signup" },
    bot: { success: true, score: 0.1, action: "signup" },
    "contact-token": { success: true, score: 0.9, action: "contact" },
  };
  return Response.json(verdicts[token ?? ""] ?? { success: false });
});

afterAll(() => {
  vi.unstubAllGlobals();
});

const BASE = "https://metrifitness.com/api/auth";

/** Rate counts are keyed by IP and path, and the `rate_limit` table is cleared
 * before each test; one IP per test keeps the memory counts apart too. */
let lastIp = 0;
const nextIp = () => `203.0.113.${++lastIp}`;

/** What the web form sends from a browser. */
const browser = (token?: string): Record<string, string> => ({
  origin: "https://metrifitness.com",
  "sec-fetch-site": "same-origin",
  "sec-fetch-mode": "cors",
  "sec-fetch-dest": "empty",
  ...(token ? { "x-recaptcha-token": token } : {}),
});

/** What the app's expo() client sends. */
const APP = {
  "expo-origin": "metri://",
  "x-skip-oauth-proxy": "true",
  "user-agent": "okhttp/4.12.0",
};

const post = (
  path: string,
  body: unknown,
  headers: Record<string, string>,
  ip: string,
  instance = auth,
) =>
  instance.handler(
    new Request(`${BASE}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": ip,
        ...headers,
      },
      body: JSON.stringify(body),
    }),
  );

const signUp = (
  body: { name: unknown; email: string; password: string },
  headers: Record<string, string>,
  ip = nextIp(),
  instance = auth,
) => post("/sign-up/email", body, headers, ip, instance);

const errorCode = async (res: Response) =>
  ((await res.json()) as { code?: string }).code;

const userByEmail = async (email: string) =>
  (await db.select().from(user).where(eq(user.email, email)))[0];

beforeEach(async () => {
  await db.delete(user);
  await db.delete(rateLimit);
  mail.length = 0;
  events.length = 0;
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("sign-up: the captcha gate", () => {
  it("lets the web form in with a good token, and stores the name trimmed", async () => {
    const res = await signUp(
      {
        name: "  Ana López ",
        email: "ana@example.com",
        password: "password-1",
      },
      browser("human"),
    );
    expect(res.status).toBe(200);
    expect((await userByEmail("ana@example.com"))?.name).toBe("Ana López");
    expect(events).toContainEqual({
      event: "signup_completed",
      props: { method: "email", client: "web" },
    });
  });

  it.each([
    ["no token", undefined],
    ["a low score", "bot"],
    ["a token minted for the contact form", "contact-token"],
  ])("refuses the web form with %s", async (_label, token) => {
    const res = await signUp(
      { name: "Ana", email: "ana@example.com", password: "password-1" },
      browser(token),
    );
    expect(res.status).toBe(403);
    expect(await errorCode(res)).toBe("captcha_failed");
    expect(await userByEmail("ana@example.com")).toBeUndefined();
  });

  it("lets the app in without a token, and records the claim", async () => {
    const res = await signUp(
      { name: "Ana", email: "ana@example.com", password: "password-1" },
      APP,
    );
    expect(res.status).toBe(200);
    expect(events).toContainEqual({
      event: "signup_completed",
      props: { method: "email", client: "app" },
    });
  });

  it("puts a browser that claims to be the app through the captcha", async () => {
    const res = await signUp(
      { name: "Ana", email: "ana@example.com", password: "password-1" },
      { ...browser(), ...APP },
    );
    expect(res.status).toBe(403);
    expect(await errorCode(res)).toBe("captcha_failed");
  });
});

describe("sign-up: the name", () => {
  it("refuses a link, before looking the address up", async () => {
    // Taken address and free address answer the same: no enumeration oracle.
    await signUp(
      { name: "Ana", email: "taken@example.com", password: "password-1" },
      APP,
    );
    for (const email of ["taken@example.com", "free@example.com"]) {
      const res = await signUp(
        {
          name: "Cheap pills at spam-deals.com",
          email,
          password: "password-1",
        },
        APP,
      );
      expect(res.status).toBe(400);
      expect(await errorCode(res)).toBe("INVALID_NAME");
    }
    expect(await userByEmail("free@example.com")).toBeUndefined();
  });

  it("refuses a name over 100 characters with its own code", async () => {
    const res = await signUp(
      {
        name: "a".repeat(101),
        email: "ana@example.com",
        password: "password-1",
      },
      APP,
    );
    expect(res.status).toBe(400);
    expect(await errorCode(res)).toBe("NAME_TOO_LONG");
  });

  it("takes the app's fallback name, the address's local part", async () => {
    const res = await signUp(
      { name: "ana.mx", email: "ana.mx@example.com", password: "password-1" },
      APP,
    );
    expect(res.status).toBe(200);
  });
});

describe("the verification email", () => {
  it("carries the link but not the name it was signed up with", async () => {
    await signUp(
      {
        name: "Your account is suspended call now",
        email: "victim@example.com",
        password: "password-1",
      },
      APP,
    );
    expect(mail).toHaveLength(1);
    const [sent] = mail;
    expect(sent.to).toBe("victim@example.com");
    expect(sent.text).toContain("/api/auth/verify-email?token=");
    expect(sent.html).not.toContain("suspended");
    expect(sent.text).not.toContain("suspended");
  });
});

describe("rate limits", () => {
  it("caps sign-ups that claim the app at 1 per IP an hour", async () => {
    const ip = nextIp();
    const first = await signUp(
      { name: "Ana", email: "a0@example.com", password: "password-1" },
      APP,
      ip,
    );
    expect(first.status).toBe(200);
    const second = await signUp(
      { name: "Ana", email: "a1@example.com", password: "password-1" },
      APP,
      ip,
    );
    expect(second.status).toBe(429);
  });

  it("never lets a web request reopen the app's cap", async () => {
    // The two rules share one per-IP bucket and one window, so a web request
    // (refused by the captcha, but counted) only ever adds to the count.
    const ip = nextIp();
    const web = await signUp(
      { name: "Ana", email: "w0@example.com", password: "password-1" },
      browser(),
      ip,
    );
    expect(web.status).not.toBe(429);
    const app = await signUp(
      { name: "Ana", email: "w1@example.com", password: "password-1" },
      APP,
      ip,
    );
    expect(app.status).toBe(429);
  });

  it.each([
    ["/request-password-reset", { email: "ana@example.com" }],
    ["/send-verification-email", { email: "ana@example.com" }],
  ])("caps %s, which mails any address, at 3 per IP", async (path, body) => {
    const ip = nextIp();
    for (let i = 0; i < 3; i++) {
      expect((await post(path, body, browser(), ip)).status).toBe(200);
    }
    expect((await post(path, body, browser(), ip)).status).toBe(429);
  });
});

describe("rate limits across instances", () => {
  /** A second serverless instance: its own memory, the same database. */
  const other = createAuth();
  const HOUR = 60 * 60 * 1000;

  const signIn = (ip: string, instance = auth) =>
    post(
      "/sign-in/email",
      { email: "nobody@example.com", password: "wrong-password" },
      browser(),
      ip,
      instance,
    );

  const appSignUp = (ip: string, instance = auth) =>
    signUp(
      {
        name: "Ana",
        email: `ana-${crypto.randomUUID()}@example.com`,
        password: "password-1",
      },
      APP,
      ip,
      instance,
    );

  const storedKeys = async () =>
    (await db.select({ key: rateLimit.key }).from(rateLimit)).map((r) => r.key);

  it("counts sign-ins on every instance against one cap, cold starts included", async () => {
    const ip = nextIp();
    for (let i = 0; i < 10; i++) {
      expect((await signIn(ip, i % 2 ? other : auth)).status).toBe(401);
    }
    const [counted] = await db
      .select({ count: rateLimit.count })
      .from(rateLimit)
      .where(eq(rateLimit.key, `${ip}|/sign-in/email`));
    expect(counted?.count).toBe(10);
    for (const instance of [auth, other, createAuth()]) {
      const res = await signIn(ip, instance);
      expect(res.status).toBe(429);
      const wait = Number(res.headers.get("x-retry-after"));
      expect(wait).toBeGreaterThan(0);
      expect(wait).toBeLessThanOrEqual(5 * 60);
    }
  });

  it("holds the app's sign-up cap across instances", async () => {
    const ip = nextIp();
    expect((await appSignUp(ip, auth)).status).toBe(200);
    for (const instance of [other, createAuth()]) {
      expect((await appSignUp(ip, instance)).status).toBe(429);
    }
  });

  it.each(["/request-password-reset", "/send-verification-email"])(
    "holds the cap on %s across instances",
    async (path) => {
      const ip = nextIp();
      const body = { email: "ana@example.com" };
      for (const instance of [auth, other, auth]) {
        expect((await post(path, body, browser(), ip, instance)).status).toBe(
          200,
        );
      }
      expect((await post(path, body, browser(), ip, other)).status).toBe(429);
    },
  );

  it("keeps live counts when it prunes, and drops the finished ones", async () => {
    const ip = nextIp();
    const now = Date.now();
    await db.insert(rateLimit).values([
      // Past every window: pruned.
      {
        id: "done",
        key: "198.51.100.1|/sign-in/email",
        count: 10,
        lastRequest: now - 7 * HOUR,
      },
      // Half an hour into the sign-up hour: still blocking.
      {
        id: "live",
        key: `${ip}|/sign-up/email`,
        count: 1,
        lastRequest: now - HOUR / 2,
      },
    ]);
    // A new window opens, which prunes.
    expect((await signIn(nextIp())).status).toBe(401);
    const keys = await storedKeys();
    expect(keys).not.toContain("198.51.100.1|/sign-in/email");
    expect(keys).toContain(`${ip}|/sign-up/email`);
    expect((await appSignUp(ip, other)).status).toBe(429);
  });

  it("leaves every other route out of the table", async () => {
    const res = await other.handler(
      new Request(`${BASE}/get-session`, {
        headers: { "x-forwarded-for": nextIp() },
      }),
    );
    expect(res.status).toBe(200);
    expect(await storedKeys()).toEqual([]);
  });

  it("falls back to the instance's own count when the table fails, never a 500", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    await db.execute(sql`alter table "rate_limit" rename to "rate_limit_gone"`);
    try {
      const ip = nextIp();
      for (let i = 0; i < 10; i++) {
        expect((await signIn(ip, other)).status).toBe(401);
      }
      expect((await signIn(ip, other)).status).toBe(429);
      // The cap is per instance until the table is back.
      expect((await signIn(ip, auth)).status).toBe(401);
      expect(logged).toHaveBeenCalledWith(
        expect.stringContaining("[auth.rate-limit.store-failed]"),
        expect.objectContaining({ path: "/sign-in/email" }),
      );
    } finally {
      await db.execute(
        sql`alter table "rate_limit_gone" rename to "rate_limit"`,
      );
    }
  });

  it("keeps a refusal when reading its wait fails", async () => {
    const ip = nextIp();
    for (let i = 0; i < 10; i++) {
      expect((await signIn(ip, other)).status).toBe(401);
    }
    // The counting statement refuses; the read for the wait that follows it
    // fails. The memory fallback would let this one through.
    const read = vi.spyOn(db, "select").mockImplementationOnce(() => {
      throw new Error("connection reset");
    });
    try {
      const res = await signIn(ip, auth);
      expect(res.status).toBe(429);
      expect(Number(res.headers.get("x-retry-after"))).toBe(5 * 60);
    } finally {
      read.mockRestore();
    }
  });

  it("lifts every cap with BETTER_AUTH_RATE_LIMIT_ENABLED=false", async () => {
    vi.stubEnv("BETTER_AUTH_RATE_LIMIT_ENABLED", "false");
    const off = createAuth();
    vi.unstubAllEnvs();
    const ip = nextIp();
    for (let i = 0; i < 12; i++) {
      expect((await signIn(ip, off)).status).toBe(401);
    }
    expect(await storedKeys()).toEqual([]);
  });
});

describe("password length", () => {
  it.each([
    ["under 8 characters", "a".repeat(7), "PASSWORD_TOO_SHORT"],
    ["over 128 characters", "a".repeat(129), "PASSWORD_TOO_LONG"],
  ])("refuses a sign-up %s", async (_label, password, code) => {
    const res = await signUp(
      { name: "Ana", email: "ana@example.com", password },
      APP,
    );
    expect(res.status).toBe(400);
    expect(await errorCode(res)).toBe(code);
    expect(await userByEmail("ana@example.com")).toBeUndefined();
  });

  it("takes one of exactly 128 characters", async () => {
    const res = await signUp(
      { name: "Ana", email: "ana@example.com", password: "a".repeat(128) },
      APP,
    );
    expect(res.status).toBe(200);
  });

  it("refuses a reset to an over-long password", async () => {
    const res = await post(
      "/reset-password",
      { token: "any-token", newPassword: "a".repeat(129) },
      browser(),
      nextIp(),
    );
    expect(res.status).toBe(400);
    expect(await errorCode(res)).toBe("PASSWORD_TOO_LONG");
  });
});

describe("update-user", () => {
  it("is off over HTTP", async () => {
    const res = await post(
      "/update-user",
      { name: "https://spam.example", image: "https://spam.example/x.png" },
      browser(),
      nextIp(),
    );
    expect(res.status).toBe(404);
  });
});

describe("a squatted address", () => {
  /** A squatter signs the victim's address up with their own password. */
  const squat = async () => {
    await signUp(
      {
        name: "Squatter",
        email: "victim@example.com",
        password: "squatter-pw",
      },
      APP,
    );
    mail.length = 0;
    const squatted = await userByEmail("victim@example.com");
    if (!squatted) throw new Error("sign-up failed");
    return squatted;
  };

  const signIn = (password: string) =>
    post(
      "/sign-in/email",
      { email: "victim@example.com", password },
      APP,
      nextIp(),
    );

  it("links a provider only when it vouches for the address", async () => {
    // Better Auth links a trusted provider even when it calls the email
    // unverified; with none trusted, an account at Google or GitHub holding
    // someone's address unconfirmed can't be linked into theirs.
    const ctx = await auth.$context;
    expect(ctx.trustedProviders).toEqual([]);
    expect(
      "trustedProviders" in (ctx.options.account?.accountLinking ?? {}),
    ).toBe(false);
  });

  it("loses its password when the owner links Google", async () => {
    const squatted = await squat();
    const ctx = await auth.$context;
    // What Better Auth's OAuth callback does on an implicit link by email.
    await ctx.internalAdapter.linkAccount({
      userId: squatted.id,
      providerId: "google",
      accountId: "google-sub-1",
    });
    await ctx.internalAdapter.updateUser(squatted.id, { emailVerified: true });

    const providers = (
      await db
        .select({ providerId: account.providerId })
        .from(account)
        .where(eq(account.userId, squatted.id))
    ).map((a) => a.providerId);
    expect(providers).toEqual(["google"]);
    expect((await signIn("squatter-pw")).status).toBe(401);

    // The squatter's name and photo go with it.
    const owned = await userByEmail("victim@example.com");
    expect(owned?.name).toBe("victim");
    expect(owned?.image).toBeNull();
  });

  it("keeps a verified account's password when it links Google", async () => {
    const squatted = await squat();
    await db
      .update(user)
      .set({ emailVerified: true })
      .where(eq(user.id, squatted.id));
    const ctx = await auth.$context;
    await ctx.internalAdapter.linkAccount({
      userId: squatted.id,
      providerId: "google",
      accountId: "google-sub-2",
    });
    expect((await signIn("squatter-pw")).status).toBe(200);
    expect((await userByEmail("victim@example.com"))?.name).toBe("Squatter");
  });

  it("leaves the password of an account opened with a provider", async () => {
    // Opened with GitHub (address unverified there), then a password set from
    // that session: linking Google later must not drop it.
    const ctx = await auth.$context;
    const owner = await ctx.internalAdapter.createUser({
      email: "oauth@example.com",
      name: "Owner",
      emailVerified: false,
    });
    await ctx.internalAdapter.linkAccount({
      userId: owner.id,
      providerId: "github",
      accountId: "gh-1",
    });
    await ctx.internalAdapter.linkAccount({
      userId: owner.id,
      providerId: "credential",
      accountId: owner.id,
      password: await ctx.password.hash("owner-password"),
    });
    await ctx.internalAdapter.linkAccount({
      userId: owner.id,
      providerId: "google",
      accountId: "google-sub-3",
    });
    const providers = (
      await db
        .select({ providerId: account.providerId })
        .from(account)
        .where(eq(account.userId, owner.id))
    )
      .map((a) => a.providerId)
      .sort();
    expect(providers).toEqual(["credential", "github", "google"]);
    expect((await userByEmail("oauth@example.com"))?.name).toBe("Owner");
  });

  it("is recovered by a password reset, which proves the inbox", async () => {
    await squat();
    const ip = nextIp();
    await post(
      "/request-password-reset",
      { email: "victim@example.com" },
      browser(),
      ip,
    );
    expect(mail).toHaveLength(1);
    const [resetMail] = mail;
    // No name in the reset email either.
    expect(resetMail.text).not.toContain("Squatter");
    expect(resetMail.html).not.toContain("Squatter");
    const token = /reset-password\/([\w-]+)/.exec(resetMail.text)?.[1];
    expect(token).toBeTruthy();

    const reset = await post(
      "/reset-password",
      { token, newPassword: "owner-password" },
      browser(),
      ip,
    );
    expect(reset.status).toBe(200);
    expect((await userByEmail("victim@example.com"))?.emailVerified).toBe(true);
    expect((await signIn("owner-password")).status).toBe(200);
    expect((await signIn("squatter-pw")).status).toBe(401);
  });
});

describe("an account Better Auth deletes", () => {
  it("takes its uploaded photo from the bucket", async () => {
    await signUp(
      { name: "Ana", email: "ana@example.com", password: "password-1" },
      browser("human"),
    );
    const ana = await userByEmail("ana@example.com");
    storage.removeAvatar.mockClear();
    await (await auth.$context).internalAdapter.deleteUser(ana!.id);
    expect(await userByEmail("ana@example.com")).toBeUndefined();
    expect(storage.removeAvatar).toHaveBeenCalledWith(ana!.id);
  });
});
