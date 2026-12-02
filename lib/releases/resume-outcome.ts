import type { NotifyOutcome } from "./notify";
import { holdText } from "./state";

/**
 * What the admin's "Resume email" (`app/admin/releases/actions.ts`) answers,
 * and the toast each answer becomes. Pure, so the copy is tested and a new
 * reason can't ship without words: raw codes never reach the screen.
 */

type ResumeRefusal = "unauthenticated" | "forbidden" | "bad_tag" | "failed";

/** `notifyRelease`'s own outcome, or why it never ran (or threw). */
export type ResumeEmailResult =
  | NotifyOutcome
  | { ok: false; reason: ResumeRefusal };

export type ResumeFailReason = Extract<
  ResumeEmailResult,
  { ok: false }
>["reason"];

export type ResumeToast = {
  title: string;
  description: string;
  variant: "success" | "error" | "info";
};

/** Exhaustive, so a new reason is a compile error until it has copy. */
const FAILED: Record<ResumeFailReason, string> = {
  unauthenticated: "Your session expired. Sign in again.",
  forbidden: "Only admins can resume release emails.",
  bad_tag: "That isn't a metri-v release tag.",
  not_found:
    "GitHub has no published release with a release.json under that tag. Nothing was stored or sent.",
  invalid:
    "release.json doesn't match its release (or the APK it points at). Nothing was stored or sent.",
  unavailable:
    "GitHub didn't answer. Nothing was stored or sent; try again in a minute.",
  failed:
    "The run stopped on an error (it's in the logs). Running it again is safe: it resumes and never emails anyone twice.",
};

const accounts = (n: number) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? "account" : "accounts"}`;

export const resumeOutcomeToast = (
  version: string,
  result: ResumeEmailResult,
): ResumeToast => {
  if (!result.ok)
    return {
      title: `Couldn't resume ${version}'s email`,
      description: FAILED[result.reason],
      variant: "error",
    };
  const { email } = result;
  switch (email.id) {
    case "already_sent":
      return {
        title: `${version} was already emailed`,
        description: "Stored again from GitHub. Nobody was emailed twice.",
        variant: "info",
      };
    case "held":
      return {
        title: `${version} wasn't emailed`,
        description:
          email.hold.id === "github_unavailable"
            ? "It was stored, but GitHub didn't say which release is the newest. Try again in a minute."
            : `It was stored. ${holdText(email.hold)}.`,
        variant: email.hold.id === "github_unavailable" ? "error" : "info",
      };
    case "stopped":
      return {
        title: `${version}'s email stopped again`,
        description:
          email.emailed > 0
            ? `${accounts(email.emailed)} got it before it stopped. Run it again to resume; nobody gets it twice.`
            : "No email went out (the logs say why: a missing key or a refused batch). Run it again to resume.",
        variant: "error",
      };
    case "sent":
      return {
        title: `${version}'s email is done`,
        description:
          email.emailed === 0
            ? "Nobody was left to email: no verified, opted-in account was waiting for it."
            : `Emailed ${accounts(email.emailed)}.`,
        variant: "success",
      };
  }
};
