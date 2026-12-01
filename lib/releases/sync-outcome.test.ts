import { describe, expect, it } from "vitest";

import { type SyncFailReason, syncOutcomeToast } from "./sync-outcome";

// The toast "Sync and send" shows: every outcome in words, never a code.

const REASONS: SyncFailReason[] = [
  "unauthenticated",
  "forbidden",
  "bad_tag",
  "not_found",
  "invalid",
  "unavailable",
  "failed",
];

describe("syncOutcomeToast", () => {
  it.each(REASONS)("words a %s refusal for people", (reason) => {
    const toast = syncOutcomeToast("1.25.0", { ok: false, reason });
    expect(toast.variant).toBe("error");
    expect(toast.title).toBe("Couldn't sync 1.25.0");
    expect(toast.description.length).toBeGreaterThan(10);
    expect(toast.description).not.toContain(reason);
  });

  it("counts who was emailed when the send finished", () => {
    expect(
      syncOutcomeToast("1.25.0", {
        ok: true,
        emailed: 1234,
        complete: true,
        alreadySent: false,
      }),
    ).toEqual({
      title: "1.25.0 is synced and announced",
      description: "Emailed 1,234 accounts.",
      variant: "success",
    });
    expect(
      syncOutcomeToast("1.25.0", {
        ok: true,
        emailed: 1,
        complete: true,
        alreadySent: false,
      }).description,
    ).toBe("Emailed 1 account.");
  });

  it("tells a stopped send from a finished one, and says it resumes", () => {
    const stopped = syncOutcomeToast("1.25.0", {
      ok: true,
      emailed: 100,
      complete: false,
      alreadySent: false,
    });
    expect(stopped.variant).toBe("error");
    expect(stopped.description).toMatch(/^100 accounts got it/);
    expect(stopped.description).toMatch(/resume/);
    expect(
      syncOutcomeToast("1.25.0", {
        ok: true,
        emailed: 0,
        complete: false,
        alreadySent: false,
      }).description,
    ).toMatch(/^No email went out/);
  });

  it("says an earlier announcement wasn't repeated", () => {
    expect(
      syncOutcomeToast("1.24.0", {
        ok: true,
        emailed: 0,
        complete: true,
        alreadySent: true,
      }),
    ).toMatchObject({
      title: "1.24.0 was already announced",
      variant: "info",
    });
    expect(
      syncOutcomeToast("1.25.0", {
        ok: true,
        emailed: 0,
        complete: true,
        alreadySent: false,
      }).title,
    ).toBe("1.25.0 is synced");
  });
});
