"use client";

import { useId, useState, useTransition } from "react";

import { draftSocialPost, type DraftResult } from "@/app/admin/social/actions";
import {
  DownloadIcon,
  ExternalLinkIcon,
  ShareIcon,
  UndoIcon,
  ZapIcon,
} from "@/components/icons";
import { CopyButton } from "@/components/shared/CopyButton";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import type { Locale } from "@/lib/i18n/config";
import type { SocialFormat } from "@/lib/og/social";
import {
  composePost,
  type PieceKind,
  type SocialPiece,
} from "@/lib/social/compose";
import {
  DESTINATIONS,
  type DestinationId,
  getDestination,
  postLength,
} from "@/lib/social/destinations";
import {
  DRAFT_FORMAT_LABEL,
  DRAFT_FORMATS,
  type DraftFormat,
} from "@/lib/social/draft";
import { cn } from "@/lib/utils";

const KIND_LABEL: Record<PieceKind, string> = {
  guide: "Guides",
  calc: "Calculators",
  exercise: "Exercises",
};
const KINDS: PieceKind[] = ["guide", "calc", "exercise"];

const DRAFT_FAILURE: Record<
  Exclude<DraftResult, { ok: true }>["reason"],
  string
> = {
  unauthenticated: "Your session ended. Sign in again.",
  forbidden: "Only an admin can draft posts.",
  not_configured: "Set ANTHROPIC_API_KEY to draft with Claude.",
  bad_input: "That guide, channel or format isn't one the composer knows.",
  not_found: "That guide has no page in this language.",
  failed: "Claude didn't answer. Try again in a moment.",
};

const imageUrl = (
  piece: SocialPiece,
  lang: Locale,
  format: SocialFormat,
  download = false,
) =>
  `/og/social?${new URLSearchParams({
    kind: piece.kind,
    id: piece.id,
    locale: lang,
    format,
    ...(download ? { download: "1" } : {}),
  })}`;

/** "123 / 2,200", red once over. */
const Count = ({
  length,
  limit,
  id,
}: {
  length: number;
  limit: number | null;
  id: string;
}) => (
  <p
    id={id}
    className={cn(
      "font-mono text-xs tabular-nums",
      limit !== null && length > limit ? "text-red-400" : "text-ink-400",
    )}
  >
    {length.toLocaleString("en-US")}
    {limit !== null ? ` / ${limit.toLocaleString("en-US")}` : " characters"}
  </p>
);

const FeedImage = ({
  piece,
  lang,
  format,
}: {
  piece: SocialPiece;
  lang: Locale;
  format: SocialFormat;
}) => (
  <figure className="flex min-w-0 flex-col gap-2">
    {/* eslint-disable-next-line @next/next/no-img-element -- a PNG the
        route draws; next/image would only re-encode it. */}
    <img
      key={imageUrl(piece, lang, format)}
      src={imageUrl(piece, lang, format)}
      alt=""
      loading="lazy"
      className={cn(
        "w-full rounded-field border border-ink-600 bg-ink-900",
        format === "portrait" ? "aspect-[4/5]" : "aspect-[9/16]",
      )}
    />
    <figcaption className="flex items-center justify-between gap-2 text-xs text-ink-400">
      <span className="font-mono">
        {format === "portrait" ? "1080×1350" : "1080×1920"}
      </span>
      <a
        href={imageUrl(piece, lang, format, true)}
        download
        className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
      >
        <DownloadIcon size={13} />
        PNG
      </a>
    </figcaption>
  </figure>
);

/**
 * The composer: a page (guide, calculator or exercise) and a channel make a
 * post sized for that channel, in English or Spanish, with its link tagged
 * per channel. The text is the person's to edit; a guide can be drafted by
 * Claude from its own text and citations. Out of here it goes by copy, the
 * platform's share link, or its own studio, and the feed images download
 * beside it. Edits live per page, channel and language until the page
 * reloads. Drawn inside the page's `Panel` (a server module).
 */
export const Composer = ({
  pieces,
  aiEnabled,
}: {
  pieces: SocialPiece[];
  aiEnabled: boolean;
}) => {
  const { toast } = useToast();
  const ids = useId();
  const [kind, setKind] = useState<PieceKind>("guide");
  const [chosen, setChosen] = useState<Record<PieceKind, string>>(() => ({
    guide: pieces.find((p) => p.kind === "guide")?.id ?? "",
    calc: pieces.find((p) => p.kind === "calc")?.id ?? "",
    exercise: pieces.find((p) => p.kind === "exercise")?.id ?? "",
  }));
  const [destinationId, setDestinationId] =
    useState<DestinationId>("instagram");
  const [wanted, setWanted] = useState<Locale>("en");
  const [format, setFormat] = useState<DraftFormat>("caption");
  const [edits, setEdits] = useState<
    Record<string, { title?: string; text?: string }>
  >({});
  const [drafting, startDraft] = useTransition();

  const ofKind = pieces.filter((p) => p.kind === kind);
  const piece = ofKind.find((p) => p.id === chosen[kind]) ?? ofKind[0];
  if (!piece) return null;
  const lang: Locale = wanted === "es" && piece.es ? "es" : "en";
  const destination = getDestination(destinationId);
  const composed = composePost(piece, destination, lang);
  const key = `${piece.kind}:${piece.id}|${destination.id}|${lang}`;
  const edit = edits[key];
  const text = edit?.text ?? composed.text;
  const title = edit?.title ?? composed.title;
  const setEdit = (patch: { title?: string; text?: string }) =>
    setEdits((all) => ({ ...all, [key]: { ...all[key], ...patch } }));
  const reset = () =>
    setEdits((all) => {
      const next = { ...all };
      delete next[key];
      return next;
    });

  const shareHref = destination.share?.({
    text,
    title: title || (piece[lang] ?? piece.en).title,
    url: composed.link,
  });

  const draft = () => {
    startDraft(async () => {
      const result: DraftResult = await draftSocialPost({
        slug: piece.id,
        locale: lang,
        destination: destination.id,
        format,
      }).catch(() => ({ ok: false, reason: "failed" }) as const);
      if (result.ok) {
        setEdits((all) => ({
          ...all,
          [key]: { ...all[key], text: result.text },
        }));
        toast({
          title: "Draft ready",
          description:
            "Check every claim against the guide before you post it.",
          variant: "success",
        });
      } else {
        toast({
          title: "No draft",
          description: DRAFT_FAILURE[result.reason],
          variant: "error",
        });
      }
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-end">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-ink-200">Page</p>
          <Segmented
            aria-label="Kind of page"
            value={kind}
            onValueChange={setKind}
            options={KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))}
          />
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor={`${ids}-piece`}>{KIND_LABEL[kind]}</Label>
          <Select
            value={piece.id}
            onValueChange={(id) => setChosen((c) => ({ ...c, [kind]: id }))}
          >
            <SelectTrigger id={`${ids}-piece`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ofKind.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.en.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-ink-200">Language</p>
          <Segmented
            aria-label="Language"
            value={lang}
            onValueChange={setWanted}
            options={
              piece.es
                ? [
                    { value: "en", label: "English" },
                    { value: "es", label: "Español" },
                  ]
                : [{ value: "en", label: "English only" }]
            }
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-ink-200">Channel</p>
        <Segmented
          aria-label="Channel"
          size="sm"
          value={destination.id}
          onValueChange={setDestinationId}
          options={DESTINATIONS.map((d) => ({ value: d.id, label: d.name }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0 space-y-4">
          {destination.titleLimit ? (
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <Label htmlFor={`${ids}-title`}>Title</Label>
                <Count
                  id={`${ids}-title-count`}
                  length={Array.from(title).length}
                  limit={destination.titleLimit}
                />
              </div>
              <Input
                id={`${ids}-title`}
                value={title}
                aria-describedby={`${ids}-title-count`}
                onChange={(e) => setEdit({ title: e.target.value })}
              />
            </div>
          ) : null}

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <Label htmlFor={`${ids}-text`}>Post</Label>
              <Count
                id={`${ids}-count`}
                length={postLength(text, destination.id)}
                limit={destination.limit}
              />
            </div>
            <Textarea
              id={`${ids}-text`}
              rows={12}
              value={text}
              aria-describedby={`${ids}-count ${ids}-note`}
              onChange={(e) => setEdit({ text: e.target.value })}
              className="leading-relaxed"
            />
            <p id={`${ids}-note`} className="text-xs text-ink-400">
              {destination.note}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <CopyButton value={text} label="Copy post" copiedLabel="Copied" />
            {destination.titleLimit ? (
              <CopyButton
                value={title}
                label="Copy title"
                copiedLabel="Copied"
              />
            ) : null}
            <CopyButton
              value={composed.link}
              label={
                destination.linkClickable
                  ? "Copy link"
                  : "Copy link for the bio"
              }
              copiedLabel="Copied"
            />
            {shareHref ? (
              <a
                href={shareHref}
                target="_blank"
                rel="noreferrer noopener"
                className={buttonVariants({ variant: "brand", size: "sm" })}
              >
                <ShareIcon size={15} />
                Share on {destination.name}
              </a>
            ) : null}
            {destination.studio ? (
              <a
                href={destination.studio.href}
                target="_blank"
                rel="noreferrer noopener"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ExternalLinkIcon size={15} />
                {destination.studio.label}
              </a>
            ) : null}
            {edit ? (
              <Button type="button" variant="ghost" size="sm" onClick={reset}>
                <UndoIcon size={15} />
                Start over
              </Button>
            ) : null}
          </div>

          {piece.kind === "guide" ? (
            <div className="space-y-3 border-t border-ink-700 pt-4">
              <div>
                <p className="text-sm font-semibold text-ink-100">
                  Draft with AI
                </p>
                <p className="mt-0.5 text-sm text-ink-400">
                  Claude reads this guide and its citations, nothing else, and
                  writes into the box above. A draft is a start: check every
                  claim against the guide before posting.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Segmented
                  aria-label="Draft format"
                  size="sm"
                  value={format}
                  onValueChange={setFormat}
                  options={DRAFT_FORMATS.map((f) => ({
                    value: f,
                    label: DRAFT_FORMAT_LABEL[f],
                  }))}
                  className="sm:w-80"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!aiEnabled}
                  loading={drafting}
                  onClick={draft}
                  aria-describedby={aiEnabled ? undefined : `${ids}-ai-off`}
                >
                  <ZapIcon size={15} />
                  Draft {DRAFT_FORMAT_LABEL[format].toLowerCase()}
                </Button>
              </div>
              {aiEnabled ? null : (
                <p id={`${ids}-ai-off`} className="text-xs text-ink-400">
                  Set ANTHROPIC_API_KEY to draft with Claude.
                </p>
              )}
            </div>
          ) : null}
        </div>

        <div className="min-w-0 space-y-2">
          <p className="text-sm font-medium text-ink-200">Images</p>
          <div className="grid grid-cols-2 gap-3">
            <FeedImage piece={piece} lang={lang} format="portrait" />
            <FeedImage piece={piece} lang={lang} format="story" />
          </div>
          <p className="text-xs text-ink-400">
            The portrait fits an Instagram or Facebook post; the story is a
            Story, or the cover of a Reel, TikTok or Short.
          </p>
        </div>
      </div>
    </div>
  );
};
