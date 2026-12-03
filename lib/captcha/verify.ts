/** reCAPTCHA v3 server-side verification.
 *
 * Posts the user-supplied token to Google's siteverify and enforces a score
 * threshold. Shared by the contact form and the auth sign-up hook so both
 * surfaces stay in lockstep.
 *
 * When `RECAPTCHA_SECRET_KEY` is unset: logs a warning and returns `ok: true`
 * (lets local dev run without keys; prod must set the key). */
const RECAPTCHA_VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";

/** Score below this is treated as a bot (0 = bot, 1 = human). */
const MIN_RECAPTCHA_SCORE = 0.5;

/** How long to wait for Google before failing the check, so a slow siteverify
 * never holds a sign-up open. */
const VERIFY_TIMEOUT_MS = 5000;

type VerificationResult =
  | { ok: true }
  | {
      ok: false;
      reason: "missing_token" | "low_score" | "wrong_action" | "verify_failed";
      codes?: string[];
    };

export type VerifyRecaptchaOptions = {
  /** Override the minimum score (mostly useful for tests). */
  minScore?: number;
  /** The action the page ran (`grecaptcha.execute(key, { action })`). When set,
   * a token minted for another action (the contact form's, say) is refused,
   * as Google recommends for v3. */
  expectedAction?: string;
};

/** Verify a reCAPTCHA v3 token server-side. Returns a discriminated
 * `VerificationResult` and never throws (a network failure or a timeout is
 * `verify_failed`), so callers translate it to a response. */
export const verifyRecaptcha = async (
  token: string | null | undefined,
  opts: VerifyRecaptchaOptions = {},
): Promise<VerificationResult> => {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    console.warn(
      "[captcha] RECAPTCHA_SECRET_KEY not set — skipping bot verification.",
    );
    return { ok: true };
  }
  if (!token) return { ok: false, reason: "missing_token" };

  let data: {
    success: boolean;
    score?: number;
    action?: string;
    "error-codes"?: string[];
  };
  try {
    const res = await fetch(RECAPTCHA_VERIFY_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    });
    if (!res.ok) return { ok: false, reason: "verify_failed" };
    data = (await res.json()) as typeof data;
  } catch {
    return { ok: false, reason: "verify_failed" };
  }

  const min = opts.minScore ?? MIN_RECAPTCHA_SCORE;
  if (!data.success || (data.score ?? 0) < min) {
    return {
      ok: false,
      reason: "low_score",
      codes: data["error-codes"],
    };
  }
  if (opts.expectedAction && data.action !== opts.expectedAction) {
    return { ok: false, reason: "wrong_action" };
  }
  return { ok: true };
};
