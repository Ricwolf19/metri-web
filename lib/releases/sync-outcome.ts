import type { EmailHold } from "./guard";
import type { NotifyOutcome } from "./notify";

/**
 * What the admin's "Sync and send" (`app/admin/releases/actions.ts`) answers,
 * and the toast each answer becomes. Pure, so the copy is tested and a new
 * reason can't ship without words: raw codes never reach the screen.
 */

export type SyncRefusal =
  | "unauthenticated"
  | "forbidden"
  | "bad_tag"
  | "failed";

/** `notifyRelease`'s own outcome, or why it never ran (or threw). */
export type SyncReleaseResult =
  | NotifyOutcome
  | { ok: false; reason: SyncRefusal };

export type SyncFailReason = Extract<
  SyncReleaseResult,
  { ok: false }
>["reason"];

export type SyncToast = {
  title: string;
  description: string;
  variant: "success" | "error" | "info";
};

/** Exhaustive, so a new reason is a compile error until it has copy. */
const FAILED: Record<SyncFailReason, string> = {
  unauthenticated: "Your session expired. Sign in again.",
  forbidden: "Only admins can sync releases.",
  bad_tag: "That isn't a metri-v release tag.",
  not_found:
    "GitHub has no published release with a release.json under that tag. Nothing was stored or sent.",
  invalid:
    "release.json doesn't match its release. Nothing was stored or sent.",
  unavailable:
    "GitHub didn't answer. Nothing was stored or sent; try again in a minute.",
  failed:
    "The sync stopped on an error (it's in the logs). Running it again is safe: it resumes and never emails anyone twice.",
};

const accounts = (n: number) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? "account" : "accounts"}`;

/** Why the guard held the email, in words. Exhaustive like `FAILED`. */
const held = (hold: EmailHold): Omit<SyncToast, "title"> => {
  switch (hold.id) {
    case "github_unavailable":
      return {
        description:
          "It was stored, but GitHub didn't answer, so whether it's the newest release is unknown. Try again in a minute.",
        variant: "error",
      };
    case "not_newest":
      return {
        description: `It was stored, but ${hold.newest} is newer: only the newest release is emailed.`,
        variant: "info",
      };
    case "not_greater":
      return {
        description: `It was stored, but ${hold.emailed} was already emailed and isn't older: a version that didn't go up is never emailed.`,
        variant: "info",
      };
  }
};

export const syncOutcomeToast = (
  version: string,
  result: SyncReleaseResult,
): SyncToast => {
  if (!result.ok)
    return {
      title: `Couldn't sync ${version}`,
      description: FAILED[result.reason],
      variant: "error",
    };
  const { email } = result;
  switch (email.id) {
    case "already_sent":
      return {
        title: `${version} was already announced`,
        description: "Stored again from GitHub. Nobody was emailed twice.",
        variant: "info",
      };
    case "held":
      return { title: `${version} wasn't emailed`, ...held(email.hold) };
    case "stopped":
      return {
        title: `${version} is synced, but the emails stopped`,
        description:
          email.emailed > 0
            ? `${accounts(email.emailed)} got it before the send stopped. Run it again to resume; nobody gets it twice.`
            : "No email went out (the logs say why: a missing key or a refused batch). Run it again to resume.",
        variant: "error",
      };
    case "sent":
      return email.emailed === 0
        ? {
            title: `${version} is synced`,
            description:
              "Nobody was left to email: no verified, opted-in account was waiting for it.",
            variant: "success",
          }
        : {
            title: `${version} is synced and announced`,
            description: `Emailed ${accounts(email.emailed)}.`,
            variant: "success",
          };
  }
};
