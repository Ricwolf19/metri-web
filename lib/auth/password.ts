import type { TFunction } from "@/lib/i18n/config";

/**
 * How long a password may be, set on Better Auth (`emailAndPassword` in
 * `server.ts`) and mirrored by every web field that sets one: sign-up, reset,
 * change and set password. The upper cap keeps a megabyte "password" from
 * reaching the hash. The copy says these numbers (`auth.passwordHint`,
 * `auth.errorPasswordShort`, `auth.errorPasswordLong`), held by its test.
 */
export const PASSWORD_LENGTH = { min: 8, max: 128 } as const;

/** react-hook-form rules for a field that sets a new password. `short` is the
 * message for one under the minimum (settings words it its own way). */
export const newPasswordRules = (
  t: TFunction,
  short: Parameters<TFunction>[0] = "auth.errorPasswordShort",
) => ({
  required: t(short),
  minLength: { value: PASSWORD_LENGTH.min, message: t(short) },
  maxLength: {
    value: PASSWORD_LENGTH.max,
    message: t("auth.errorPasswordLong"),
  },
});
