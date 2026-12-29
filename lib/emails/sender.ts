// Resend's shared sender (test mode) delivers only to the Resend account's own
// address, the usual cause of "the user never got the email": production
// verifies a domain in Resend and sets AUTH_FROM_EMAIL.
const DEFAULT_FROM = "Metri <onboarding@resend.dev>";

/** One sender for everything an account receives: verification, reset,
 * release, monthly and news emails. The contact form has its own
 * (CONTACT_FROM_EMAIL), since what it sends goes to the team, not to an
 * account. */
export const senderAddress = (): string =>
  process.env.AUTH_FROM_EMAIL ?? DEFAULT_FROM;
