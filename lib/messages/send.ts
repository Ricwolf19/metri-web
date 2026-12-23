import "server-only";

import { Resend } from "resend";

import { ANALYTICS_TIME_ZONE, todayIn } from "@/lib/analytics/range";
import {
  BATCH_SIZE,
  type BatchMessages,
  type BatchResult,
  pauseBetweenBatches,
  sendBatch,
} from "@/lib/emails/batch";
import { renderMessageEmail } from "@/lib/emails/render";
import { senderAddress } from "@/lib/emails/sender";
import {
  signUnsubscribeToken,
  UNSUBSCRIBE_PLACEHOLDER,
  unsubscribeHeaders,
  unsubscribePageUrl,
} from "@/lib/emails/unsubscribe";
import type { Locale } from "@/lib/i18n/config";
import { event } from "@/lib/log/logger";

import {
  claim,
  hasOpenClaims,
  nextRecipients,
  type Recipient,
  release,
  staleBatches,
  stampSent,
} from "./deliveries";
import { duePeriod } from "./due";
import { type MessageContent, messageLocales } from "./model";
import { getMessage, listActiveMessages, markSent } from "./store";

/** Resend forgets an idempotency key after 24 hours; stay inside it. */
const KEY_LIFETIME_MS = 23 * 3_600_000;

export type RunOutcome = {
  /** Emails Resend accepted in this run. */
  sent: number;
  /** Everyone due has theirs. False = the next daily run goes on. */
  complete: boolean;
  /** Why it stopped short: Resend's error name, or ours. */
  stoppedBy?: string;
};

type Rendered = { subject: string; html: string; text: string };
/** A message drawn once per language it goes out in. */
type Drawn = Partial<Record<Locale, Rendered>>;

const render = async (
  locale: Locale,
  content: MessageContent,
): Promise<Rendered> => ({
  subject: content.subject,
  ...(await renderMessageEmail({
    locale,
    content,
    unsubscribeUrl: UNSUBSCRIBE_PLACEHOLDER,
  })),
});

/** One person's email, in the language they read when the message has it. */
const addressed = (
  drawn: Drawn,
  { id, email, locale }: Recipient,
): BatchMessages[number] => {
  const lang = drawn[locale] ? locale : locale === "es" ? "en" : "es";
  const { subject, html, text } = drawn[lang]!;
  const token = signUnsubscribeToken(id, "news") ?? "";
  const page = unsubscribePageUrl(token, lang, "news");
  return {
    from: senderAddress(),
    to: email,
    subject,
    html: html.replaceAll(UNSUBSCRIBE_PLACEHOLDER, page),
    text: text.replaceAll(UNSUBSCRIBE_PLACEHOLDER, page),
    headers: unsubscribeHeaders(token, lang, "news"),
  };
};

/** One batch to Resend, its outcome logged. An address Resend can't send to is
 * skipped and never tried again, or it would hold back everyone after it. */
const deliver = async (
  resend: Resend,
  messageId: string,
  batch: string,
  drawn: Drawn,
  people: Recipient[],
): Promise<BatchResult> => {
  const result = await sendBatch(
    resend,
    people.map((person) => addressed(drawn, person)),
    batch,
    { retryUnsure: true, skipInvalid: true },
  );
  if (!result.ok)
    event.error("message.batch-failed", {
      id: messageId,
      batch,
      size: people.length,
      refusal: result.refusal,
      error: result.error,
    });
  else if (result.skipped.length > 0)
    event.warn("message.recipients-skipped", {
      id: messageId,
      batch,
      skipped: result.skipped.map(({ index, message }) => ({
        userId: people[index]?.id,
        message,
      })),
    });
  return result;
};

/**
 * Batches left by a run that died before it knew whether they went out. Sent
 * again under the same key, which Resend answers without a second email if it
 * had taken the first. Past the key's lifetime that no longer holds, so they
 * count as sent: missing one email beats getting it twice.
 */
const settleStaleBatches = async (
  resend: Resend,
  messageId: string,
  drawn: Drawn,
  now: Date,
): Promise<{ sent: number; stoppedBy?: string }> => {
  let sent = 0;
  for (const { batch, claimedAt, people } of await staleBatches(
    messageId,
    now,
  )) {
    if (now.getTime() - claimedAt.getTime() >= KEY_LIFETIME_MS) {
      event.warn("message.batch-assumed-sent", {
        id: messageId,
        batch,
        size: people.length,
      });
      await stampSent(messageId, batch);
      continue;
    }
    if (people.length === 0) {
      await release(messageId, batch);
      continue;
    }
    const result = await deliver(resend, messageId, batch, drawn, people);
    if (result.ok) sent += result.accepted;
    // A 409 on the key means Resend took this batch the first time, with words
    // or people that have changed since. Any other refusal means it never did.
    else if (result.refusal !== "invalid_idempotent_request") {
      if (result.refusal) await release(messageId, batch);
      return { sent, stoppedBy: result.refusal ?? "no_answer" };
    }
    await stampSent(messageId, batch);
    await pauseBetweenBatches();
  }
  return { sent };
};

/**
 * Send a message to everyone due who hasn't had it, in batches of a hundred,
 * until it is done, it is stopped, Resend refuses (its daily quota, say) or
 * `budgetMs` runs out. Safe to repeat and to run twice at once: each person
 * is claimed before the send, and the next daily run picks up the rest.
 */
export const runMessage = async (
  id: string,
  budgetMs: number,
  now = new Date(),
): Promise<RunOutcome> => {
  const startedAt = Date.now();
  const message = await getMessage(id);
  if (message?.status !== "active" || !message.activatedAt)
    return { sent: 0, complete: true };
  const day = (at: Date) => todayIn(ANALYTICS_TIME_ZONE, at);
  const period = duePeriod(message, day(now), day(message.activatedAt));
  if (!period) return { sent: 0, complete: true };

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !signUnsubscribeToken("probe", "news")) {
    // No signing secret, no working unsubscribe link: refuse to send rather
    // than mail people something they cannot opt out of.
    const stoppedBy = apiKey
      ? "BETTER_AUTH_SECRET_missing"
      : "RESEND_API_KEY_missing";
    event.error("message.send-skipped", { id, reason: stoppedBy });
    return { sent: 0, complete: false, stoppedBy };
  }

  const resend = new Resend(apiKey);
  const drawn: Drawn = {};
  for (const locale of messageLocales(message.audience))
    drawn[locale] = await render(locale, message.content[locale]);

  let { sent, stoppedBy } = await settleStaleBatches(resend, id, drawn, now);
  for (let first = true; !stoppedBy; first = false) {
    if (Date.now() - startedAt > budgetMs) {
      stoppedBy = "time";
      break;
    }
    // The operator may have stopped it since the last batch.
    if (!first && (await getMessage(id))?.status !== "active") {
      stoppedBy = "stopped";
      break;
    }
    const due = await nextRecipients(message, period, now);
    if (due.length === 0) break;
    const batch = `message-${crypto.randomUUID()}`;
    const mine = await claim(id, period, due, batch, now);
    // Another run got to them first.
    if (mine.length === 0) continue;

    const result = await deliver(resend, id, batch, drawn, mine);
    if (result.ok) {
      await stampSent(id, batch);
      sent += result.accepted;
      if (due.length < BATCH_SIZE) break;
      await pauseBetweenBatches();
    } else {
      // Refused: nothing went out, so these people are free for the next run.
      // No answer: they stay claimed until `settleStaleBatches` finds out.
      if (result.refusal) await release(id, batch);
      stoppedBy = result.refusal ?? "no_answer";
    }
  }
  // Nobody left to claim isn't everybody served: a batch without an answer, or
  // another run's, may still come back.
  if (!stoppedBy && (await hasOpenClaims(id))) stoppedBy = "unconfirmed";

  // A yearly or after-sign-up message stays on for whoever comes next.
  const once = message.trigger === "now" || message.trigger === "date";
  if (!stoppedBy && once) await markSent(id, new Date());
  const outcome: RunOutcome = {
    sent,
    complete: !stoppedBy,
    ...(stoppedBy && { stoppedBy }),
  };
  event.info("message.run", { id, period, ...outcome });
  return outcome;
};

/** The daily run: every active message, the oldest first, within one budget.
 * One that fails never stops the others. */
export const runDueMessages = async (
  budgetMs: number,
  now = new Date(),
): Promise<{ messages: number; sent: number; complete: boolean }> => {
  const startedAt = Date.now();
  const active = await listActiveMessages();
  const total = { messages: active.length, sent: 0, complete: true };
  for (const { id } of active) {
    try {
      const left = budgetMs - (Date.now() - startedAt);
      const outcome = await runMessage(id, left, now);
      total.sent += outcome.sent;
      total.complete &&= outcome.complete;
    } catch (error) {
      total.complete = false;
      event.error("message.run-failed", { id, error });
    }
  }
  return total;
};

/** One copy to the admin who asks, whatever the message's audience: the only
 * way an unsaved or unfinished one ever leaves. */
export const sendTest = async (
  to: string,
  userId: string,
  locale: Locale,
  content: MessageContent,
): Promise<{ ok: boolean; reason?: string }> => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: "RESEND_API_KEY_missing" };
  const email = addressed(
    { [locale]: await render(locale, content) },
    { id: userId, email: to, locale },
  );
  const { error } = await new Resend(apiKey).emails.send({
    ...email,
    subject: `[Test] ${content.subject}`,
  } as Parameters<Resend["emails"]["send"]>[0]);
  return error ? { ok: false, reason: error.name } : { ok: true };
};
