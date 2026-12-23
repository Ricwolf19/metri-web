import "server-only";

import { and, count, desc, eq, isNotNull, ne } from "drizzle-orm";

import { db } from "@/lib/db";
import { message, messageDelivery } from "@/lib/db/schema";
import { isOneOf } from "@/lib/utils";

import {
  type MessageInput,
  type MessageStatus,
  parseMessage,
  STATUSES,
} from "./model";

export type StoredMessage = MessageInput & {
  id: string;
  status: MessageStatus;
  activatedAt: Date | null;
  finishedAt: Date | null;
  updatedAt: Date;
};

/** A row read back through the same parser that let it in; null if its JSON no
 * longer fits. */
const readRow = (row: typeof message.$inferSelect): StoredMessage | null => {
  const input = parseMessage(row);
  if (!input || !isOneOf(STATUSES, row.status)) return null;
  return {
    ...input,
    id: row.id,
    status: row.status,
    activatedAt: row.activatedAt,
    finishedAt: row.finishedAt,
    updatedAt: row.updatedAt,
  };
};

export const getMessage = async (id: string): Promise<StoredMessage | null> => {
  const [row] = await db
    .select()
    .from(message)
    .where(eq(message.id, id))
    .limit(1);
  return row ? readRow(row) : null;
};

/** Every message, the last touched first, with how many emails it sent. */
export const listMessages = async (): Promise<
  (StoredMessage & { sent: number })[]
> => {
  const [rows, counts] = await Promise.all([
    db.select().from(message).orderBy(desc(message.updatedAt)),
    db
      .select({ id: messageDelivery.messageId, n: count() })
      .from(messageDelivery)
      .where(isNotNull(messageDelivery.sentAt))
      .groupBy(messageDelivery.messageId),
  ]);
  const sent = new Map(counts.map((c) => [c.id, c.n]));
  return rows
    .map(readRow)
    .filter((m) => m !== null)
    .map((m) => ({ ...m, sent: sent.get(m.id) ?? 0 }));
};

export const listActiveMessages = async (): Promise<StoredMessage[]> => {
  const rows = await db
    .select()
    .from(message)
    .where(eq(message.status, "active"))
    .orderBy(message.activatedAt);
  return rows.map(readRow).filter((m) => m !== null);
};

/** Store a new draft, or a draft's changes. False when `id` is no draft (it
 * was switched on, or deleted, since the form opened). */
export const saveDraft = async (
  id: string,
  input: MessageInput,
  isNew: boolean,
): Promise<boolean> => {
  if (isNew) {
    await db.insert(message).values({ id, ...input });
    return true;
  }
  const rows = await db
    .update(message)
    .set({ ...input, updatedAt: new Date() })
    .where(and(eq(message.id, id), eq(message.status, "draft")))
    .returning({ id: message.id });
  return rows.length > 0;
};

/** Switch a draft on. One statement, so two clicks can't both win. */
export const activate = async (id: string, now: Date): Promise<boolean> => {
  const rows = await db
    .update(message)
    .set({
      status: "active",
      activatedAt: now,
      finishedAt: null,
      updatedAt: now,
    })
    .where(and(eq(message.id, id), eq(message.status, "draft")))
    .returning({ id: message.id });
  return rows.length > 0;
};

/** Back to a draft: a run in progress stops before its next batch. */
export const stop = async (id: string): Promise<boolean> => {
  const rows = await db
    .update(message)
    .set({ status: "draft", updatedAt: new Date() })
    .where(and(eq(message.id, id), eq(message.status, "active")))
    .returning({ id: message.id });
  return rows.length > 0;
};

export const markSent = async (id: string, now: Date): Promise<void> => {
  await db
    .update(message)
    .set({ status: "sent", finishedAt: now })
    .where(and(eq(message.id, id), eq(message.status, "active")));
};

/** Delete a message that isn't on, its delivery log with it. */
export const removeMessage = async (id: string): Promise<boolean> => {
  const rows = await db
    .delete(message)
    .where(and(eq(message.id, id), ne(message.status, "active")))
    .returning({ id: message.id });
  return rows.length > 0;
};
