import "server-only";

import { and, asc, eq, isNull, lt, notExists, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { messageDelivery, user, userProfile } from "@/lib/db/schema";
import { BATCH_SIZE } from "@/lib/emails/batch";
import { type Locale, localeFromTag } from "@/lib/i18n/config";

import { messageAudience } from "./audience";
import type { StoredMessage } from "./store";

/**
 * Who has a message, who is owed it and who is in between: a delivery is
 * claimed before its batch goes to Resend and stamped once Resend took it, so
 * a run that dies in the middle leaves a claim behind, never a guess.
 */

export type Recipient = { id: string; email: string; locale: Locale };

/** A claim this old belongs to a run that died, not to one still going. */
const STALE_CLAIM_MS = 10 * 60_000;

/** The next people due who have no row yet, in id order. */
export const nextRecipients = async (
  message: StoredMessage,
  period: string,
  now: Date,
): Promise<Recipient[]> => {
  const { trigger, delayDays, activatedAt } = message;
  const rows = await db
    .select({ id: user.id, email: user.email, locale: userProfile.locale })
    .from(user)
    .leftJoin(userProfile, eq(userProfile.id, user.id))
    .where(
      and(
        messageAudience(
          message.audience,
          trigger === "signup"
            ? {
                delayDays: delayDays ?? 0,
                activatedAt: activatedAt ?? now,
                now,
              }
            : undefined,
        ),
        notExists(
          db
            .select({ one: sql`1` })
            .from(messageDelivery)
            .where(
              and(
                eq(messageDelivery.messageId, message.id),
                eq(messageDelivery.userId, user.id),
                eq(messageDelivery.period, period),
              ),
            ),
        ),
      ),
    )
    .orderBy(asc(user.id))
    .limit(BATCH_SIZE);
  return rows.map((r) => ({ ...r, locale: localeFromTag(r.locale) }));
};

/** Take those people for one batch. Two runs at once each keep only the rows
 * they inserted, so nobody is in both. */
export const claim = async (
  messageId: string,
  period: string,
  recipients: Recipient[],
  batch: string,
  now: Date,
): Promise<Recipient[]> => {
  const rows = await db
    .insert(messageDelivery)
    .values(
      recipients.map(({ id }) => ({
        messageId,
        userId: id,
        period,
        batch,
        claimedAt: now,
      })),
    )
    .onConflictDoNothing()
    .returning({ userId: messageDelivery.userId });
  const mine = new Set(rows.map((r) => r.userId));
  return recipients.filter(({ id }) => mine.has(id));
};

const inBatch = (messageId: string, batch: string) =>
  and(
    eq(messageDelivery.messageId, messageId),
    eq(messageDelivery.batch, batch),
  );

/** Resend took the batch. */
export const stampSent = (messageId: string, batch: string) =>
  db
    .update(messageDelivery)
    .set({ sentAt: new Date() })
    .where(inBatch(messageId, batch));

/** Nothing of the batch went out: its people are owed the message again. */
export const release = (messageId: string, batch: string) =>
  db
    .delete(messageDelivery)
    .where(and(inBatch(messageId, batch), isNull(messageDelivery.sentAt)));

/** Whether some batch is still neither sent nor released. */
export const hasOpenClaims = async (messageId: string): Promise<boolean> => {
  const rows = await db
    .select({ one: sql`1` })
    .from(messageDelivery)
    .where(
      and(
        eq(messageDelivery.messageId, messageId),
        isNull(messageDelivery.sentAt),
      ),
    )
    .limit(1);
  return rows.length > 0;
};

export type StaleBatch = {
  batch: string;
  claimedAt: Date;
  /** Those who still want the news: some may have left it since the claim. */
  people: Recipient[];
};

/** The batches a dead run left behind. */
export const staleBatches = async (
  messageId: string,
  now: Date,
): Promise<StaleBatch[]> => {
  const rows = await db
    .select({
      batch: messageDelivery.batch,
      claimedAt: messageDelivery.claimedAt,
      id: user.id,
      email: user.email,
      wantsNews: user.newsEmails,
      locale: userProfile.locale,
    })
    .from(messageDelivery)
    .innerJoin(user, eq(user.id, messageDelivery.userId))
    .leftJoin(userProfile, eq(userProfile.id, user.id))
    .where(
      and(
        eq(messageDelivery.messageId, messageId),
        isNull(messageDelivery.sentAt),
        lt(messageDelivery.claimedAt, new Date(now.getTime() - STALE_CLAIM_MS)),
      ),
    )
    .orderBy(asc(user.id));
  const batches = new Map<string, StaleBatch>();
  for (const { batch, claimedAt, wantsNews, id, email, locale } of rows) {
    const stale = batches.get(batch) ?? { batch, claimedAt, people: [] };
    if (wantsNews)
      stale.people.push({ id, email, locale: localeFromTag(locale) });
    batches.set(batch, stale);
  }
  return [...batches.values()];
};
