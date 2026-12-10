"use server";

import * as Sentry from "@sentry/nextjs";

import { requireAdminActor } from "@/lib/admin/actor";
import { getDoc } from "@/lib/docs";
import { DOC_SOURCES } from "@/lib/docs/sources";
import { isLocale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import { event } from "@/lib/log/logger";
import { hashtagsFor, readOnLine } from "@/lib/social/compose";
import {
  getDestination,
  isDestinationId,
  taggedUrl,
} from "@/lib/social/destinations";
import {
  buildDraftPrompt,
  DRAFT_MAX_TOKENS,
  DRAFT_MODEL,
  guideProse,
  isDraftFormat,
  readDraft,
} from "@/lib/social/draft";
import { absoluteUrl } from "@/lib/utils";

export type DraftResult =
  | { ok: true; text: string }
  | {
      ok: false;
      reason:
        | "unauthenticated"
        | "forbidden"
        | "not_configured"
        | "bad_input"
        | "not_found"
        | "failed";
    };

const SLUG_RE = /^[a-z0-9-]{1,80}$/;
const MESSAGES_URL = "https://api.anthropic.com/v1/messages";
/** Under the page's `maxDuration` (60 s), so a slow answer ends here as
 * `failed` instead of the platform killing the action. */
const DRAFT_TIMEOUT_MS = 55_000;

/**
 * "Draft with AI" in the composer: one guide, one channel, one format →
 * Claude's draft, grounded only in the guide's text and citations
 * (`buildDraftPrompt`). The draft goes back to the composer's text box for a
 * person to check against the guide; nothing is posted or stored. Off
 * without `ANTHROPIC_API_KEY`. Never rejects on its own: a failure is logged
 * and answers `failed`.
 */
export const draftSocialPost = async (input: unknown): Promise<DraftResult> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!key) return { ok: false, reason: "not_configured" };

  const { slug, locale, destination, format } = (input ?? {}) as Record<
    string,
    unknown
  >;
  if (
    typeof slug !== "string" ||
    !SLUG_RE.test(slug) ||
    !isLocale(locale) ||
    !isDestinationId(destination) ||
    !isDraftFormat(format)
  )
    return { ok: false, reason: "bad_input" };

  try {
    const doc = getDoc(locale, slug);
    if (!doc) return { ok: false, reason: "not_found" };

    const channel = getDestination(destination);
    const link = taggedUrl(
      absoluteUrl(`${routePath("docs", locale)}/${slug}`),
      destination,
      slug,
    );
    const { system, user } = buildDraftPrompt({
      guide: {
        title: doc.meta.title,
        description: doc.meta.description,
        body: guideProse(doc.content),
      },
      sources: (DOC_SOURCES[slug] ?? []).map((source) => source.text),
      destination: channel,
      locale,
      format,
      closing: readOnLine("guide", channel, locale, link),
      hashtags: hashtagsFor(doc.meta.category, locale, channel.hashtags),
    });

    const res = await fetch(MESSAGES_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: DRAFT_MODEL,
        max_tokens: DRAFT_MAX_TOKENS,
        system,
        messages: [{ role: "user", content: user }],
      }),
      signal: AbortSignal.timeout(DRAFT_TIMEOUT_MS),
      cache: "no-store",
    });
    const body: unknown = await res.json().catch(() => null);
    const text = res.ok ? readDraft(body) : null;
    if (!text) {
      // The API's error type (`authentication_error`, `overloaded_error`…)
      // or why its answer stopped (`max_tokens`, `refusal`): never its
      // message, nor anything of the request.
      const { error: apiError, stop_reason: stop } = (body ?? {}) as {
        error?: { type?: unknown };
        stop_reason?: unknown;
      };
      event.error("admin.social-draft-failed", {
        slug,
        destination,
        format,
        status: res.status,
        apiError: apiError?.type,
        stop,
      });
      return { ok: false, reason: "failed" };
    }
    event.info("admin.social-draft", {
      slug,
      destination,
      format,
      by: actor.adminId,
    });
    return { ok: true, text };
  } catch (error) {
    event.error("admin.social-draft-failed", {
      slug,
      destination,
      format,
      error,
    });
    Sentry.captureException(error);
    return { ok: false, reason: "failed" };
  }
};
