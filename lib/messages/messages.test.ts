import { describe, expect, it } from "vitest";

import { duePeriod, nextYearly } from "./due";
import {
  EMPTY_MESSAGE,
  type MessageInput,
  messageProblems,
  parseMessage,
  readEmails,
} from "./model";
import { MESSAGE_TEMPLATES } from "./templates";
import { parseBody } from "./text";

const TODAY = "2026-12-22";

describe("parseBody", () => {
  it("reads paragraphs, lists, bold and links", () => {
    expect(
      parseBody("One\nline **bold**\n\n- a\n- [b](/programs)\n\nLast"),
    ).toEqual([
      {
        type: "paragraph",
        content: [
          { type: "text", text: "One" },
          { type: "text", text: " line " },
          { type: "bold", text: "bold" },
        ],
      },
      {
        type: "list",
        items: [
          [{ type: "text", text: "a" }],
          [{ type: "link", text: "b", href: "/programs" }],
        ],
      },
      { type: "paragraph", content: [{ type: "text", text: "Last" }] },
    ]);
  });

  it("never makes a link of anything but https or a site path", () => {
    for (const href of [
      "javascript:alert(1)",
      "http://x.y",
      "//evil.example",
      "/\\evil.example",
    ])
      expect(parseBody(`[x](${href})`)).toEqual([
        {
          type: "paragraph",
          content: [{ type: "text", text: `[x](${href})` }],
        },
      ]);
  });
});

describe("duePeriod", () => {
  it("sends a dated message on its day, and later if its day was missed", () => {
    const message = { trigger: "date", sendOn: TODAY } as const;
    expect(duePeriod(message, "2026-12-21", "2026-12-01")).toBeNull();
    expect(duePeriod(message, TODAY, "2026-12-01")).toBe("once");
    expect(duePeriod(message, "2026-12-25", "2026-12-01")).toBe("once");
  });

  it("sends a yearly one once a year, with two days of grace", () => {
    const message = { trigger: "yearly", sendOn: "2026-12-31" } as const;
    const due = (today: string) => duePeriod(message, today, "2026-01-01");
    expect(due("2026-12-30")).toBeNull();
    expect(due("2026-12-31")).toBe("2026");
    expect(due("2027-01-02")).toBe("2026");
    expect(due("2027-01-03")).toBeNull();
    expect(due("2027-12-31")).toBe("2027");
  });

  it("never sends a yearly one for a day before it was switched on", () => {
    const message = { trigger: "yearly", sendOn: "2026-12-21" } as const;
    expect(duePeriod(message, TODAY, TODAY)).toBeNull();
    expect(nextYearly("2026-12-21", TODAY)).toBe("2027-12-21");
  });

  it("starts a yearly one on its first day, not the same day a year before", () => {
    const message = { trigger: "yearly", sendOn: "2028-01-04" } as const;
    expect(duePeriod(message, "2027-01-04", TODAY)).toBeNull();
    expect(duePeriod(message, "2028-01-04", TODAY)).toBe("2028");
    expect(nextYearly("2028-01-04", TODAY)).toBe("2028-01-04");
  });

  it("moves 29 February to 1 March in a common year", () => {
    const message = { trigger: "yearly", sendOn: "2024-02-29" } as const;
    expect(duePeriod(message, "2027-02-28", "2026-01-01")).toBeNull();
    expect(duePeriod(message, "2027-03-01", "2026-01-01")).toBe("2027");
  });
});

const ready: MessageInput = {
  ...EMPTY_MESSAGE,
  content: {
    en: { subject: "S", heading: "H", body: "B", ctaLabel: "", ctaUrl: "" },
    es: { subject: "S", heading: "H", body: "B", ctaLabel: "", ctaUrl: "" },
  },
};

describe("messageProblems", () => {
  it("lets a finished message out", () => {
    expect(messageProblems(ready, TODAY)).toEqual([]);
  });

  it("asks only for the languages its audience reads", () => {
    const onlyEn = {
      ...ready,
      content: { ...ready.content, es: EMPTY_MESSAGE.content.es },
    };
    expect(messageProblems(onlyEn, TODAY)).toHaveLength(1);
    expect(
      messageProblems(
        { ...onlyEn, audience: { ...onlyEn.audience, locale: "en" } },
        TODAY,
      ),
    ).toEqual([]);
  });

  it("holds a half button, a bad link, a blank and a day gone by", () => {
    const withEn = (patch: object) => ({
      ...ready,
      content: { ...ready.content, en: { ...ready.content.en, ...patch } },
    });
    for (const patch of [
      { ctaLabel: "Go" },
      { ctaLabel: "Go", ctaUrl: "http://x.y" },
      { subject: "New: [[feature]]" },
    ])
      expect(messageProblems(withEn(patch), TODAY)).toHaveLength(1);
    expect(
      messageProblems(
        { ...ready, trigger: "date", sendOn: "2026-12-21" },
        TODAY,
      ),
    ).toHaveLength(1);
    for (const delayDays of [null, -1, 2.5, 400])
      expect(
        messageProblems({ ...ready, trigger: "signup", delayDays }, TODAY),
      ).toHaveLength(1);
    expect(
      messageProblems(
        {
          ...ready,
          audience: { ...ready.audience, emails: ["ana@x.co", "luis"] },
        },
        TODAY,
      ),
    ).toEqual(["Not an email address: luis."]);
  });
});

describe("parseMessage", () => {
  it("keeps what the trigger uses and drops the rest", () => {
    expect(
      parseMessage({ ...ready, sendOn: TODAY, delayDays: 3 }),
    ).toMatchObject({ trigger: "now", sendOn: null, delayDays: null });
    expect(
      parseMessage({ ...ready, trigger: "signup", delayDays: 3 })?.delayDays,
    ).toBe(3);
  });

  it("folds a subject onto one line, so it can't add a header", () => {
    const content = {
      ...ready.content,
      en: { ...ready.content.en, subject: "Hi\r\nBcc: x@y.z" },
    };
    expect(parseMessage({ ...ready, content })?.content.en.subject).toBe(
      "Hi Bcc: x@y.z",
    );
  });

  it("refuses what isn't a message", () => {
    for (const bad of [
      null,
      {},
      { ...ready, trigger: "hourly" },
      { ...ready, trigger: "date", sendOn: "2026-02-30" },
      { ...ready, trigger: "date", sendOn: "2026-13-01" },
      { ...ready, trigger: "signup", delayDays: -1 },
      { ...ready, audience: { ...ready.audience, emails: ["nope"] } },
    ])
      expect(parseMessage(bad)).toBeNull();
  });

  it("reads pasted emails however they are separated", () => {
    expect(readEmails(" A@x.co, b@x.co;\nb@x.co ")).toEqual([
      "a@x.co",
      "b@x.co",
    ]);
  });
});

describe("the templates", () => {
  it.each(MESSAGE_TEMPLATES)("$id is a message in both languages", (tpl) => {
    expect(parseMessage(tpl.message)).toEqual(tpl.message);
    // Only the blanks to fill in may hold one back.
    for (const problem of messageProblems(tpl.message, TODAY))
      expect(problem).toMatch(/\[\[blank\]\]|https:\/\//);
  });
});
