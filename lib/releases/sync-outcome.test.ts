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
        email: { id: "sent", emailed: 1234 },
      }),
    ).toEqual({
      title: "1.25.0 is synced and announced",
      description: "Emailed 1,234 accounts.",
      variant: "success",
    });
    expect(
      syncOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "sent", emailed: 1 },
      }).description,
    ).toBe("Emailed 1 account.");
  });

  it("tells a stopped send from a finished one, and says it resumes", () => {
    const stopped = syncOutcomeToast("1.25.0", {
      ok: true,
      email: { id: "stopped", emailed: 100 },
    });
    expect(stopped.variant).toBe("error");
    expect(stopped.description).toMatch(/^100 accounts got it/);
    expect(stopped.description).toMatch(/resume/);
    expect(
      syncOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "stopped", emailed: 0 },
      }).description,
    ).toMatch(/^No email went out/);
  });

  it("says an earlier announcement wasn't repeated", () => {
    expect(
      syncOutcomeToast("1.24.0", { ok: true, email: { id: "already_sent" } }),
    ).toMatchObject({
      title: "1.24.0 was already announced",
      variant: "info",
    });
    expect(
      syncOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "sent", emailed: 0 },
      }).title,
    ).toBe("1.25.0 is synced");
  });

  it("says why the guard held the email, naming the release that won", () => {
    const newer = syncOutcomeToast("1.25.0", {
      ok: true,
      email: { id: "held", hold: { id: "not_newest", newest: "1.26.0" } },
    });
    expect(newer).toMatchObject({
      title: "1.25.0 wasn't emailed",
      variant: "info",
    });
    expect(newer.description).toContain("1.26.0 is newer");
    expect(
      syncOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "held", hold: { id: "not_greater", emailed: "1.25.0" } },
      }).description,
    ).toContain("1.25.0 was already emailed");
    expect(
      syncOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "held", hold: { id: "github_unavailable" } },
      }).variant,
    ).toBe("error");
  });
});
