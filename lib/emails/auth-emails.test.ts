import { describe, expect, it } from "vitest";

import { renderResetPasswordEmail, renderVerifyEmail } from "./render";

// The verification and reset emails go to whatever address a form was given,
// and the account's name is whatever text came with it. They carry neither the
// name nor any other text from the form: only our copy and the signed link.

const VERIFY_URL =
  "https://metrifitness.com/api/auth/verify-email?token=abc.def&callbackURL=%2F";
const RESET_URL =
  "https://metrifitness.com/api/auth/reset-password/tok123?callbackURL=";

describe("auth emails", () => {
  it("greet without a name", async () => {
    for (const { html, text } of [
      await renderVerifyEmail({ url: VERIFY_URL, expiresIn: "1 hour" }),
      await renderResetPasswordEmail({ url: RESET_URL, expiresIn: "1 hour" }),
    ]) {
      expect(text).toMatch(/^\s*Hi,$/m);
      expect(html).toContain("Hi,");
    }
  });

  it("take no name prop, so a caller can't put one back", async () => {
    const spam = "Cheap pills at spam-deals";
    const verify = await renderVerifyEmail({
      url: VERIFY_URL,
      // @ts-expect-error -- `name` is not a prop of the verify email any more.
      name: spam,
    });
    const reset = await renderResetPasswordEmail({
      url: RESET_URL,
      // @ts-expect-error -- nor of the reset email.
      name: spam,
    });
    for (const { html, text } of [verify, reset]) {
      expect(html).not.toContain("Cheap pills");
      expect(text).not.toContain("Cheap pills");
    }
  });

  it("carry the link and its lifetime", async () => {
    const { html, text } = await renderVerifyEmail({
      url: VERIFY_URL,
      expiresIn: "1 hour",
    });
    expect(text).toContain(VERIFY_URL);
    expect(html).toContain("verify-email?token=abc.def");
    expect(text).toContain("expires in 1 hour");
  });
});
