import { describe, expect, it } from "vitest";

import { createT } from "@/lib/i18n/config";

import { newPasswordRules, PASSWORD_LENGTH } from "./password";

const en = createT("en");
const es = createT("es");

describe("PASSWORD_LENGTH", () => {
  it("is what the copy says, in both languages", () => {
    for (const t of [en, es]) {
      expect(t("auth.passwordHint")).toContain(String(PASSWORD_LENGTH.min));
      expect(t("auth.errorPasswordShort")).toContain(
        String(PASSWORD_LENGTH.min),
      );
      expect(t("settings.errorPasswordShort")).toContain(
        String(PASSWORD_LENGTH.min),
      );
      expect(t("auth.errorPasswordLong")).toContain(
        String(PASSWORD_LENGTH.max),
      );
    }
  });
});

describe("newPasswordRules", () => {
  it("holds a field to the server's limits, with translated messages", () => {
    const rules = newPasswordRules(es);
    expect(rules.minLength).toEqual({
      value: PASSWORD_LENGTH.min,
      message: es("auth.errorPasswordShort"),
    });
    expect(rules.maxLength).toEqual({
      value: PASSWORD_LENGTH.max,
      message: es("auth.errorPasswordLong"),
    });
    expect(rules.required).toBe(es("auth.errorPasswordShort"));
  });

  it("takes the settings wording for a short password", () => {
    const rules = newPasswordRules(en, "settings.errorPasswordShort");
    expect(rules.minLength.message).toBe(en("settings.errorPasswordShort"));
    expect(rules.maxLength.message).toBe(en("auth.errorPasswordLong"));
  });
});
