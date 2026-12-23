import { readFileSync } from "node:fs";
import { join } from "node:path";

import { sql } from "drizzle-orm";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { GET as cron } from "@/app/api/cron/messages/route";
import { POST as oneClickUnsubscribe } from "@/app/api/releases/unsubscribe/route";
import { db } from "@/lib/db";

import { countAudience } from "./audience";
import { EMPTY_MESSAGE, type MessageInput } from "./model";
import { runMessage } from "./send";
import { activate, getMessage, listMessages, saveDraft, stop } from "./store";

/**
 * A message end to end: every committed migration on PGlite, Resend mocked.
 * What matters is who gets it, and that nobody gets it twice however often it
 * runs, stops or fails.
 */

const { batchSend } = vi.hoisted(() => ({ batchSend: vi.fn() }));

vi.mock("resend", () => ({
  Resend: class {
    batch = { send: batchSend };
  },
}));

vi.mock("@sentry/nextjs", () => ({ captureException: () => undefined }));

vi.mock("@/lib/emails/batch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/emails/batch")>()),
  pauseBetweenBatches: async () => undefined,
}));

vi.mock("@/lib/db", async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const client = new PGlite();
  const dir = join(process.cwd(), "drizzle/migrations");
  const journal = JSON.parse(
    readFileSync(join(dir, "meta/_journal.json"), "utf8"),
  ) as { entries: { tag: string }[] };
  for (const { tag } of journal.entries)
    await client.exec(readFileSync(join(dir, `${tag}.sql`), "utf8"));
  return { db: drizzle(client) };
});

const NOW = new Date("2026-12-22T16:00:00Z");
const DAY = 86_400_000;
const later = (days: number) => new Date(NOW.getTime() + days * DAY);
const BUDGET = 60_000;

type Mail = {
  to: string;
  subject: string;
  html: string;
  headers: Record<string, string>;
};
const mails = (): Mail[] => batchSend.mock.calls.flatMap(([m]) => m as Mail[]);
const recipients = () => mails().map((m) => m.to.split("@")[0]);

const addUser = (
  id: string,
  {
    news = true as boolean | null,
    verified = true,
    plan = "free",
    createdAt = new Date("2026-01-01T00:00:00Z"),
  } = {},
) =>
  db.execute(sql`
    insert into "user" ("id","name","email","email_verified","plan","news_emails","created_at")
    values (${id}, ${id}, ${`${id}@x.dev`}, ${verified}, ${plan}, ${news}, ${createdAt.toISOString()})
  `);

const speaks = (id: string, locale: string) =>
  db.execute(
    sql`insert into "user_profile" ("id","locale") values (${id}, ${locale})`,
  );

const words = (subject: string) => ({
  subject,
  heading: "Heading",
  body: "Body with a [link](/programs).",
  ctaLabel: "Go",
  ctaUrl: "/programs",
});

/** A message switched on at `at`. */
const live = async (
  patch: Partial<MessageInput> = {},
  at = NOW,
): Promise<string> => {
  const id = crypto.randomUUID();
  await saveDraft(
    id,
    {
      ...EMPTY_MESSAGE,
      content: { en: words("Hello"), es: words("Hola") },
      ...patch,
    },
    true,
  );
  await activate(id, at);
  return id;
};

beforeAll(() => {
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-test-secret-test-secret");
  vi.stubEnv("CRON_SECRET", "cron-secret");
});
afterAll(() => vi.unstubAllEnvs());

beforeEach(async () => {
  batchSend.mockReset();
  batchSend.mockImplementation(async (batch: unknown[]) => ({
    data: { data: batch.map((_, i) => ({ id: `e${i}` })) },
    error: null,
  }));
  await db.execute(sql`delete from "message"`);
  await db.execute(sql`delete from "user"`);
});

describe("who gets a message", () => {
  it("is only a verified account that turned the news on", async () => {
    await addUser("yes");
    await addUser("never-asked", { news: null });
    await addUser("declined", { news: false });
    await addUser("unverified", { verified: false });

    await runMessage(await live(), BUDGET, NOW);

    expect(recipients()).toEqual(["yes"]);
  });

  it("each in their language, with a link that stops the news alone", async () => {
    await addUser("ana");
    await speaks("ana", "es-MX");
    await addUser("bob");

    await runMessage(await live(), BUDGET, NOW);

    const [ana, bob] = mails();
    expect([ana.subject, bob.subject]).toEqual(["Hola", "Hello"]);
    expect(ana.html).toContain("/es/cancelar-suscripcion?token=");
    expect(ana.html).not.toContain("__METRI");
    const oneClick = ana.headers["List-Unsubscribe"].slice(1, -1);
    expect(oneClick).toContain("list=news");
    const res = await oneClickUnsubscribe(new Request(oneClick));
    expect(res.status).toBe(200);
    const { rows } = await db.execute(
      sql`select news_emails, release_emails from "user" where id = 'ana'`,
    );
    expect(rows[0]).toEqual({ news_emails: false, release_emails: true });
  });

  it("can be one language, one plan or a few accounts", async () => {
    await addUser("es-free");
    await speaks("es-free", "es");
    await addUser("en-free");
    await addUser("en-premium", { plan: "premium" });
    const all = EMPTY_MESSAGE.audience;

    expect(await countAudience(all)).toBe(3);
    expect(await countAudience({ ...all, locale: "es" })).toBe(1);
    expect(await countAudience({ ...all, locale: "en" })).toBe(2);
    expect(await countAudience({ ...all, plan: "premium" })).toBe(1);
    // Naming an account never gets past its own choice.
    await addUser("declined", { news: false });
    expect(
      await countAudience({
        ...all,
        emails: ["en-free@x.dev", "declined@x.dev"],
      }),
    ).toBe(1);
  });
});

describe("when it goes out", () => {
  it("waits for its day, goes once, and is done", async () => {
    await addUser("ana");
    const id = await live({ trigger: "date", sendOn: "2026-12-24" });

    await runMessage(id, BUDGET, NOW);
    expect(batchSend).not.toHaveBeenCalled();

    await runMessage(id, BUDGET, later(2));
    await runMessage(id, BUDGET, later(3));
    expect(recipients()).toEqual(["ana"]);
    expect((await getMessage(id))?.status).toBe("sent");
  });

  it("goes every year to the same people, and stays on", async () => {
    await addUser("ana");
    const id = await live({ trigger: "yearly", sendOn: "2026-12-22" });

    for (const days of [0, 1, 365, 366])
      await runMessage(id, BUDGET, later(days));

    expect(recipients()).toEqual(["ana", "ana"]);
    expect((await getMessage(id))?.status).toBe("active");
  });

  it("reaches new accounts on their day, never the ones from before", async () => {
    await addUser("old", { createdAt: later(-30) });
    await addUser("two-days-in", { createdAt: later(-2) });
    const id = await live({ trigger: "signup", delayDays: 3 });
    await addUser("new", { createdAt: later(1) });

    await runMessage(id, BUDGET, NOW);
    expect(batchSend).not.toHaveBeenCalled();
    await runMessage(id, BUDGET, later(1));
    expect(recipients()).toEqual(["two-days-in"]);
    await runMessage(id, BUDGET, later(5));
    expect(recipients()).toEqual(["two-days-in", "new"]);
  });

  it("lets an after-sign-up message go once its day is long past", async () => {
    await addUser("late-reader", { news: null, createdAt: later(1) });
    const id = await live({ trigger: "signup", delayDays: 3 });
    // Turned the news on three months after joining.
    await db.execute(sql`update "user" set news_emails = true`);
    await runMessage(id, BUDGET, later(90));
    expect(batchSend).not.toHaveBeenCalled();
  });

  it("runs from the daily cron, behind its secret", async () => {
    await addUser("ana");
    await live();
    const call = (secret: string) =>
      cron(
        new Request("https://x.y/api/cron/messages", {
          headers: { authorization: `Bearer ${secret}` },
        }),
      );
    expect((await call("wrong")).status).toBe(401);
    expect(batchSend).not.toHaveBeenCalled();
    expect(await (await call("cron-secret")).json()).toMatchObject({ sent: 1 });
  });
});

describe("never twice", () => {
  const crowd = async (n: number) => {
    for (let i = 0; i < n; i++) await addUser(`u${String(i).padStart(3, "0")}`);
  };

  it("sends in batches and to each person once", async () => {
    await crowd(130);
    const id = await live();
    expect(await runMessage(id, BUDGET, NOW)).toEqual({
      sent: 130,
      complete: true,
    });
    expect(batchSend.mock.calls.map(([m]) => m.length)).toEqual([100, 30]);
    expect(new Set(recipients()).size).toBe(130);
    expect((await listMessages())[0].sent).toBe(130);
  });

  it("goes on where a spent quota stopped it", async () => {
    await crowd(130);
    const id = await live();
    batchSend
      .mockImplementationOnce(async (batch: unknown[]) => ({
        data: { data: batch },
        error: null,
      }))
      .mockResolvedValueOnce({
        data: null,
        error: { name: "daily_quota_exceeded", message: "100 a day" },
      });

    expect(await runMessage(id, BUDGET, NOW)).toEqual({
      sent: 100,
      complete: false,
      stoppedBy: "daily_quota_exceeded",
    });
    expect((await getMessage(id))?.status).toBe("active");

    batchSend.mockClear();
    expect(await runMessage(id, BUDGET, later(1))).toEqual({
      sent: 30,
      complete: true,
    });
    expect(recipients()[0]).toBe("u100");
  });

  it("retries a batch nobody answered for under the same key", async () => {
    await addUser("ana");
    const id = await live();
    batchSend.mockRejectedValue(new Error("socket hang up"));
    expect(await runMessage(id, BUDGET, NOW)).toMatchObject({
      complete: false,
      stoppedBy: "no_answer",
    });
    const key = batchSend.mock.calls[0][1];

    batchSend.mockReset();
    batchSend.mockResolvedValue({ data: { data: [{}] }, error: null });
    const soon = new Date(NOW.getTime() + 3_600_000);
    expect(await runMessage(id, BUDGET, soon)).toEqual({
      sent: 1,
      complete: true,
    });
    expect(batchSend.mock.calls).toHaveLength(1);
    expect(batchSend.mock.calls[0][1]).toEqual(key);
  });

  it("isn't done while a batch has no answer, however soon it runs again", async () => {
    await addUser("ana");
    const id = await live();
    batchSend.mockRejectedValue(new Error("socket hang up"));
    await runMessage(id, BUDGET, NOW);
    batchSend.mockClear();

    const minute = new Date(NOW.getTime() + 60_000);
    expect(await runMessage(id, BUDGET, minute)).toEqual({
      sent: 0,
      complete: false,
      stoppedBy: "unconfirmed",
    });
    expect(batchSend).not.toHaveBeenCalled();
    expect((await getMessage(id))?.status).toBe("active");
  });

  it("still owes the message to a retried batch Resend refuses", async () => {
    await addUser("ana");
    const id = await live();
    batchSend.mockRejectedValue(new Error("socket hang up"));
    await runMessage(id, BUDGET, NOW);
    batchSend.mockReset();
    batchSend.mockResolvedValueOnce({
      data: null,
      error: { name: "daily_quota_exceeded", message: "100 a day" },
    });
    const hour = new Date(NOW.getTime() + 3_600_000);
    expect(await runMessage(id, BUDGET, hour)).toMatchObject({
      stoppedBy: "daily_quota_exceeded",
    });

    batchSend.mockResolvedValue({ data: { data: [{}] }, error: null });
    expect(await runMessage(id, BUDGET, later(2))).toEqual({
      sent: 1,
      complete: true,
    });
  });

  it("drops from a retried batch whoever has left the news since", async () => {
    await addUser("ana");
    await addUser("bob");
    const id = await live();
    batchSend.mockRejectedValue(new Error("socket hang up"));
    await runMessage(id, BUDGET, NOW);
    batchSend.mockReset();
    batchSend.mockResolvedValue({ data: { data: [{}] }, error: null });
    const hour = new Date(NOW.getTime() + 3_600_000);

    await db.execute(
      sql`update "user" set news_emails = false where id = 'ana'`,
    );
    await runMessage(id, BUDGET, hour);
    expect(recipients()).toEqual(["bob"]);
    expect((await getMessage(id))?.status).toBe("sent");
  });

  it("skips an address Resend can't send to, and nobody else", async () => {
    await addUser("ana");
    await addUser("bad");
    const id = await live();
    batchSend.mockResolvedValue({
      data: { data: [{}], errors: [{ index: 1, message: "invalid" }] },
      error: null,
    });
    expect(await runMessage(id, BUDGET, NOW)).toEqual({
      sent: 1,
      complete: true,
    });
    expect(batchSend.mock.calls[0][1]).toMatchObject({
      batchValidation: "permissive",
    });
  });

  it("counts an unanswered batch as sent once its key has expired", async () => {
    await addUser("ana");
    const id = await live();
    batchSend.mockRejectedValue(new Error("socket hang up"));
    await runMessage(id, BUDGET, NOW);
    batchSend.mockClear();
    await runMessage(id, BUDGET, later(1));
    expect(batchSend).not.toHaveBeenCalled();
    expect((await getMessage(id))?.status).toBe("sent");
  });

  it("keeps two runs at once from sharing anyone", async () => {
    await crowd(5);
    const id = await live();
    await Promise.all([
      runMessage(id, BUDGET, NOW),
      runMessage(id, BUDGET, NOW),
    ]);
    expect(recipients().sort()).toEqual([
      "u000",
      "u001",
      "u002",
      "u003",
      "u004",
    ]);
  });

  it("stops between batches, and never mails again who already got it", async () => {
    await crowd(130);
    const id = await live();
    batchSend.mockImplementationOnce(async (batch: unknown[]) => {
      await stop(id);
      return { data: { data: batch }, error: null };
    });
    expect(await runMessage(id, BUDGET, NOW)).toMatchObject({
      sent: 100,
      stoppedBy: "stopped",
    });
    await activate(id, NOW);
    batchSend.mockClear();
    await runMessage(id, BUDGET, NOW);
    expect(recipients()).toHaveLength(30);
  });

  it("changes a draft, never a message that is on", async () => {
    const id = await live();
    expect(await saveDraft(id, EMPTY_MESSAGE, false)).toBe(false);
    await stop(id);
    expect(await saveDraft(id, EMPTY_MESSAGE, false)).toBe(true);
  });
});
