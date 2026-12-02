import { describe, expect, it } from "vitest";

import { type ResumeFailReason, resumeOutcomeToast } from "./resume-outcome";

// The toast "Resume email" shows: every outcome in words, never a code.

const REASONS: ResumeFailReason[] = [
  "unauthenticated",
  "forbidden",
  "bad_tag",
  "not_found",
  "invalid",
  "unavailable",
  "failed",
];

describe("resumeOutcomeToast", () => {
  it.each(REASONS)("words a %s refusal for people", (reason) => {
    const toast = resumeOutcomeToast("1.25.0", { ok: false, reason });
    expect(toast.variant).toBe("error");
    expect(toast.title).toBe("Couldn't resume 1.25.0's email");
    expect(toast.description.length).toBeGreaterThan(10);
    expect(toast.description).not.toContain(reason);
  });

  it("counts who was emailed when the send finished", () => {
    expect(
      resumeOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "sent", emailed: 1234 },
      }),
    ).toEqual({
      title: "1.25.0's email is done",
      description: "Emailed 1,234 accounts.",
      variant: "success",
    });
    expect(
      resumeOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "sent", emailed: 1 },
      }).description,
    ).toBe("Emailed 1 account.");
  });

  it("tells a stopped send from a finished one, and says it resumes", () => {
    const stopped = resumeOutcomeToast("1.25.0", {
      ok: true,
      email: { id: "stopped", emailed: 100 },
    });
    expect(stopped.variant).toBe("error");
    expect(stopped.description).toMatch(/^100 accounts got it/);
    expect(stopped.description).toMatch(/resume/);
    expect(
      resumeOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "stopped", emailed: 0 },
      }).description,
    ).toMatch(/^No email went out/);
  });

  it("says an earlier announcement wasn't repeated", () => {
    expect(
      resumeOutcomeToast("1.24.0", { ok: true, email: { id: "already_sent" } }),
    ).toMatchObject({
      title: "1.24.0 was already emailed",
      variant: "info",
    });
    expect(
      resumeOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "sent", emailed: 0 },
      }).description,
    ).toMatch(/^Nobody was left to email/);
  });

  it("says why the guard held the email, naming the release that won", () => {
    const newer = resumeOutcomeToast("1.25.0", {
      ok: true,
      email: { id: "held", hold: { id: "not_newest", newest: "1.26.0" } },
    });
    expect(newer).toMatchObject({
      title: "1.25.0 wasn't emailed",
      variant: "info",
    });
    expect(newer.description).toBe(
      "It was stored. 1.26.0 is newer: only the newest release is emailed.",
    );
    expect(
      resumeOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "held", hold: { id: "not_greater", emailed: "1.25.0" } },
      }).description,
    ).toContain("1.25.0 was already emailed");
    expect(
      resumeOutcomeToast("1.25.0", {
        ok: true,
        email: { id: "held", hold: { id: "github_unavailable" } },
      }).variant,
    ).toBe("error");
  });
});
