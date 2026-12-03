import { describe, expect, it } from "vitest";

import { createT } from "@/lib/i18n/config";

import { authErrorMessage } from "./errors";

const en = createT("en");
const es = createT("es");

describe("authErrorMessage: the sign-up gate's codes", () => {
  it("maps INVALID_NAME in both languages", () => {
    const err = { code: "INVALID_NAME", status: 400 };
    expect(authErrorMessage(en, err)).toBe(en("auth.errorNameInvalid"));
    expect(authErrorMessage(es, err)).toBe(es("auth.errorNameInvalid"));
    expect(authErrorMessage(es, err)).not.toBe(authErrorMessage(en, err));
  });

  it("maps NAME_TOO_LONG to the length message", () => {
    expect(authErrorMessage(en, { code: "NAME_TOO_LONG" })).toBe(
      "Name must be at most 100 characters.",
    );
    expect(authErrorMessage(es, { code: "NAME_TOO_LONG" })).toBe(
      "El nombre no puede tener más de 100 caracteres.",
    );
  });

  it("keeps captcha_failed on the bot message", () => {
    expect(authErrorMessage(en, { code: "captcha_failed", status: 403 })).toBe(
      en("auth.errorBot"),
    );
  });

  it("never shows the server's English message for these codes", () => {
    const err = { code: "INVALID_NAME", message: "invalid name: link" };
    expect(authErrorMessage(es, err)).not.toContain("invalid name");
  });
});

describe("authErrorMessage: password length", () => {
  it.each([
    ["PASSWORD_TOO_SHORT", "auth.errorPasswordShort"],
    ["PASSWORD_TOO_LONG", "auth.errorPasswordLong"],
  ] as const)("maps Better Auth's %s in both languages", (code, key) => {
    const err = { code, message: "Password too long", status: 400 };
    expect(authErrorMessage(en, err)).toBe(en(key));
    expect(authErrorMessage(es, err)).toBe(es(key));
  });
});

describe("authErrorMessage: rate limited", () => {
  /** What the client hands a form for Better Auth's 429 (`carryRetryAfter`). */
  const limited = (retryAfter?: number) => ({
    status: 429,
    message: "Too many requests. Please try again later.",
    ...(retryAfter === undefined ? {} : { retryAfter }),
  });

  it("says a few minutes when the server gave no wait", () => {
    expect(authErrorMessage(en, limited())).toBe(en("auth.errorRateLimit"));
    expect(authErrorMessage(es, limited())).toBe(es("auth.errorRateLimit"));
  });

  it.each([
    [1, "Too many attempts. Try again in a minute."],
    [60, "Too many attempts. Try again in a minute."],
    [61, "Too many attempts. Try again in 2 minutes."],
    [299, "Too many attempts. Try again in 5 minutes."],
    [3540, "Too many attempts. Try again in 59 minutes."],
    [3541, "Too many attempts. Try again in an hour."],
    [3600, "Too many attempts. Try again in an hour."],
    [3601, "Too many attempts. Try again in 2 hours."],
    [6 * 3600, "Too many attempts. Try again in 6 hours."],
  ])("rounds a %is wait up", (seconds, message) => {
    expect(authErrorMessage(en, limited(seconds))).toBe(message);
  });

  it("says the wait in Spanish too", () => {
    expect(authErrorMessage(es, limited(240))).toBe(
      "Demasiados intentos. Inténtalo de nuevo en 4 minutos.",
    );
    expect(authErrorMessage(es, limited(5 * 3600))).toBe(
      "Demasiados intentos. Inténtalo de nuevo en 5 horas.",
    );
  });

  it("wins over any code the body carries", () => {
    expect(
      authErrorMessage(en, { ...limited(120), code: "INVALID_PASSWORD" }),
    ).toBe("Too many attempts. Try again in 2 minutes.");
  });
});
