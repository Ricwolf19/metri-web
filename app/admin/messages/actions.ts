"use server";

import * as Sentry from "@sentry/nextjs";
import { eq } from "drizzle-orm";
import { refresh } from "next/cache";

import { requireAdminActor } from "@/lib/admin/actor";
import { ANALYTICS_TIME_ZONE, todayIn } from "@/lib/analytics/range";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { renderMessageEmail } from "@/lib/emails/render";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { event } from "@/lib/log/logger";
import { countAudience } from "@/lib/messages/audience";
import {
  type MessageInput,
  messageProblems,
  parseMessage,
} from "@/lib/messages/model";
import { runMessage, type RunOutcome, sendTest } from "@/lib/messages/send";
import {
  activate,
  getMessage,
  removeMessage,
  saveDraft,
  stop,
} from "@/lib/messages/store";

type Refusal = {
  ok: false;
  reason:
    | "unauthenticated"
    | "forbidden"
    | "bad_input"
    /** It changed since the page loaded: switched on, stopped or deleted. */
    | "changed"
    | "unfinished"
    | "refused"
    | "failed";
  detail?: string;
};
export type Answer<T = object> = ({ ok: true } & T) | Refusal;

/** Under the page's `maxDuration` (60 s); the daily run takes up the rest. */
const RUN_BUDGET_MS = 40_000;

const ID_RE = /^[0-9a-f-]{36}$/;
const isId = (id: unknown): id is string =>
  typeof id === "string" && ID_RE.test(id);

const BAD: Refusal = { ok: false, reason: "bad_input" };
const CHANGED: Refusal = { ok: false, reason: "changed" };

/** Logs what an action threw and answers `failed`, so none ever rejects. */
const guarded = async <T>(
  name: string,
  run: () => Promise<Answer<T>>,
): Promise<Answer<T>> => {
  try {
    return await run();
  } catch (error) {
    event.error(`admin.message-${name}-failed`, { error });
    Sentry.captureException(error);
    return { ok: false, reason: "failed" };
  }
};

/** An action that changes a message: the list is read again whatever came of
 * it, since one that threw may have switched it on first. */
const changing = async <T>(
  name: string,
  run: () => Promise<Answer<T>>,
): Promise<Answer<T>> => {
  const answer = await guarded(name, run);
  refresh();
  return answer;
};

/** Store a draft: a new one, or changes to one that isn't on. */
export const saveMessage = async (
  id: unknown,
  input: unknown,
): Promise<Answer<{ id: string }>> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  const message = parseMessage(input);
  if (!message || (id !== null && !isId(id))) return BAD;
  return changing("save", async () => {
    const key = id ?? crypto.randomUUID();
    if (!(await saveDraft(key, message, id === null))) return CHANGED;
    return { ok: true, id: key };
  });
};

/** Switch a draft on; what is due today starts going out in this call. */
export const startMessage = async (
  id: unknown,
): Promise<Answer<{ run: RunOutcome }>> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  if (!isId(id)) return BAD;
  return changing("start", async () => {
    const message = await getMessage(id);
    if (!message) return CHANGED;
    const now = new Date();
    const problems = messageProblems(
      message,
      todayIn(ANALYTICS_TIME_ZONE, now),
    );
    if (problems.length > 0)
      return { ok: false, reason: "unfinished", detail: problems.join(" ") };
    if (!(await activate(id, now))) return CHANGED;
    event.info("admin.message-started", { id, by: actor.adminId });
    const run = await runMessage(id, RUN_BUDGET_MS, now);
    return { ok: true, run };
  });
};

/** Go on with an active message now instead of at the next daily run. */
export const continueMessage = async (
  id: unknown,
): Promise<Answer<{ run: RunOutcome }>> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  if (!isId(id)) return BAD;
  return changing("continue", async () => ({
    ok: true,
    run: await runMessage(id, RUN_BUDGET_MS),
  }));
};

/** Back to a draft. Whoever already has it never gets it again. */
export const stopMessage = async (id: unknown): Promise<Answer> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  if (!isId(id)) return BAD;
  return changing("stop", async () => {
    if (!(await stop(id))) return CHANGED;
    event.info("admin.message-stopped", { id, by: actor.adminId });
    return { ok: true };
  });
};

export const deleteMessage = async (id: unknown): Promise<Answer> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  if (!isId(id)) return BAD;
  return changing("delete", async () => {
    if (!(await removeMessage(id))) return CHANGED;
    event.info("admin.message-deleted", { id, by: actor.adminId });
    return { ok: true };
  });
};

/** How many accounts would get it today. */
export const countRecipients = async (
  input: unknown,
): Promise<Answer<{ count: number }>> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  const message = parseMessage(input);
  if (!message) return BAD;
  return guarded("count", async () => ({
    ok: true,
    count: await countAudience(message.audience),
  }));
};

const inLocale = (
  input: unknown,
  locale: unknown,
): { message: MessageInput; locale: Locale } | null => {
  const message = parseMessage(input);
  return message && isLocale(locale) ? { message, locale } : null;
};

/** The email as an inbox draws it, for the preview's frame. */
export const previewMessage = async (
  input: unknown,
  locale: unknown,
): Promise<Answer<{ html: string }>> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  const asked = inLocale(input, locale);
  if (!asked) return BAD;
  return guarded("preview", async () => {
    const { html } = await renderMessageEmail({
      locale: asked.locale,
      content: asked.message.content[asked.locale],
      unsubscribeUrl: "#",
    });
    return { ok: true, html };
  });
};

/** One copy to the admin's own address. */
export const testMessage = async (
  input: unknown,
  locale: unknown,
): Promise<Answer<{ to: string }>> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  const asked = inLocale(input, locale);
  if (!asked) return BAD;
  return guarded("test", async () => {
    const [me] = await db
      .select({ email: user.email })
      .from(user)
      .where(eq(user.id, actor.adminId))
      .limit(1);
    if (!me) return CHANGED;
    const result = await sendTest(
      me.email,
      actor.adminId,
      asked.locale,
      asked.message.content[asked.locale],
    );
    return result.ok
      ? { ok: true, to: me.email }
      : { ok: false, reason: "refused", detail: result.reason };
  });
};
