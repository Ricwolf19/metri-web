import "server-only";

import type { Resend } from "resend";

/** Resend's batch endpoint accepts at most 100 messages per call. */
export const BATCH_SIZE = 100;
/** Resend's default rate limit is ~2 requests/s; stay under it between batches. */
const BATCH_GAP_MS = 600;
/** The wait before a batch's one retry. */
const RETRY_BACKOFF_MS = 1500;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const pauseBetweenBatches = () => sleep(BATCH_GAP_MS);

export type BatchMessages = Parameters<Resend["batch"]["send"]>[0];

export type BatchResult =
  | {
      ok: true;
      accepted: number;
      /** With `skipInvalid`, the messages Resend left out, by position. */
      skipped: { index: number; message: string }[];
    }
  | {
      ok: false;
      error: unknown;
      /** Why Resend refused (its error name): nothing went out. Null when
       * whether the batch went out is unknown. */
      refusal: string | null;
    };

/** Answers that don't say whether the batch went out: the SDK returns the
 * first for a request that never got through, too. */
const UNSURE = new Set([
  "application_error",
  "internal_server_error",
  "concurrent_idempotent_requests",
]);
const ATTEMPTS = 2;

/**
 * One Resend batch call. Rate limited, it waits and tries once more; with
 * `retryUnsure`, so does one left without a clear answer. The key is the same,
 * so Resend never sends the batch twice. With `skipInvalid` a message Resend
 * can't send is left out, instead of the whole batch refused over it.
 */
export const sendBatch = async (
  resend: Resend,
  messages: BatchMessages,
  idempotencyKey: string,
  { retryUnsure = false, skipInvalid = false } = {},
): Promise<BatchResult> => {
  for (let attempt = 1; ; attempt++) {
    let failure: Extract<BatchResult, { ok: false }>;
    try {
      const { data, error } = await resend.batch.send(messages, {
        idempotencyKey,
        ...(skipInvalid && { batchValidation: "permissive" as const }),
      });
      if (!error)
        return {
          ok: true,
          accepted: data?.data.length ?? messages.length,
          skipped: data?.errors ?? [],
        };
      const refusal = UNSURE.has(error.name) ? null : error.name;
      failure = { ok: false, error: error.message, refusal };
    } catch (error) {
      failure = { ok: false, error, refusal: null };
    }
    const retry =
      failure.refusal === "rate_limit_exceeded" ||
      (retryUnsure && failure.refusal === null);
    if (!retry || attempt === ATTEMPTS) return failure;
    await sleep(RETRY_BACKOFF_MS);
  }
};
