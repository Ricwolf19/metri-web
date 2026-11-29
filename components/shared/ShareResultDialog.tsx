"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef, useState } from "react";

import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  ShareIcon,
} from "@/components/icons";
import {
  shareIconClass,
  useFileShare,
  useNativeShare,
} from "@/components/shared/share";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { track } from "@/lib/analytics/track";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The card as a file for the share sheet. */
type CardFile =
  | { status: "loading" }
  | { status: "ready"; file: File }
  | { status: "failed" };

const isAbort = (error: unknown): boolean =>
  error instanceof DOMException && error.name === "AbortError";

/**
 * The result card as a `File`, fetched before the tap: iOS only lets
 * `navigator.share` run inside the tap's user activation, which an awaited
 * fetch can outlast. `load(src)` fetches it (a card already ready for the
 * same `src` is kept); `cancel()` drops a fetch in flight, as unmounting does.
 */
const useCardFile = (fileName: string) => {
  const [card, setCard] = useState<CardFile>({ status: "loading" });
  const inFlight = useRef<AbortController | null>(null);
  const source = useRef<string | null>(null);

  useEffect(() => () => inFlight.current?.abort(), []);

  const cancel = () => inFlight.current?.abort();

  const load = (src: string) => {
    if (src === source.current && card.status === "ready") return;
    const controller = new AbortController();
    inFlight.current = controller;
    source.current = src;
    setCard({ status: "loading" });
    fetch(src, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.blob();
      })
      .then((blob) => {
        const file = new File([blob], fileName, { type: "image/png" });
        if (!navigator.canShare({ files: [file] })) {
          throw new Error("unsupported");
        }
        setCard({ status: "ready", file });
      })
      .catch(() => {
        if (!controller.signal.aborted) setCard({ status: "failed" });
      });
  };

  return { card, load, cancel };
};

const secondaryAction =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-ink-600 py-2 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-800 hover:text-ink-50 disabled:opacity-60";

/**
 * Share a result: a link that reproduces it, a QR of that link (encoded
 * on-device, from `sm` up: it carries a result from a computer to a phone),
 * the native share sheet, and a branded card image that can be shared as a
 * file where the sheet takes one (phones), copied to the clipboard or
 * downloaded. `links()` runs when the dialog opens (it needs
 * `window.location`), so the trigger can sit in server HTML. The trigger is
 * a labelled button, or at `variant="icon"` the page header's share icon.
 */
export const ShareResultDialog = ({
  links,
  fileName,
  analyticsId,
  triggerLabel,
  title,
  description,
  variant = "button",
  triggerClassName,
}: {
  links: () => { url: string; imageUrl: string };
  fileName: string;
  /** Goes into the `share_*` analytics events as `subject`. */
  analyticsId: string;
  triggerLabel: string;
  title: string;
  description: string;
  variant?: "button" | "icon";
  triggerClassName?: string;
}) => {
  const t = useT();
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyingImage, setCopyingImage] = useState(false);
  const canNativeShare = useNativeShare();
  const canShareFiles = useFileShare();
  const { card, load: loadCard, cancel: cancelCard } = useCardFile(fileName);

  const capture = (open: boolean) => {
    cancelCard();
    if (!open) return;
    track("share_clicked", { subject: analyticsId });
    const built = links();
    setUrl(built.url);
    setImageUrl(built.imageUrl);
    setCopied(false);
    if (canShareFiles) loadCard(built.imageUrl);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      track("share_method", { subject: analyticsId, method: "copy" });
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // The link is printed beside the button; selecting it by hand works.
    }
  };

  const downloadCard = () => {
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = fileName;
    a.click();
    track("share_method", { subject: analyticsId, method: "image_download" });
  };

  /** Copies the PNG itself. Safari needs the blob promise handed to
   * ClipboardItem synchronously inside the click, hence no await before it. */
  const copyImage = async () => {
    if (copyingImage) return;
    setCopyingImage(true);
    try {
      if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
        throw new Error("unsupported");
      }
      const blob = fetch(imageUrl).then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.blob();
      });
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      track("share_method", { subject: analyticsId, method: "image_copy" });
      toast({ title: t("share.imageCopied"), variant: "success" });
    } catch {
      // Browsers without image clipboard support (Firefox, some Android
      // WebViews) get the file instead of a failure banner.
      downloadCard();
    } finally {
      setCopyingImage(false);
    }
  };

  /** Hands the PNG to the share sheet (a chat, a story), straight from the
   * tap. Cancelling the sheet is an answer, not a failure; anything else
   * gets the file instead. */
  const shareImage = () => {
    if (card.status !== "ready") return;
    track("share_method", { subject: analyticsId, method: "image_share" });
    navigator
      .share({ files: [card.file], title: document.title })
      .catch((error: unknown) => {
        if (!isAbort(error)) downloadCard();
      });
  };

  const nativeShare = () => {
    track("share_method", { subject: analyticsId, method: "native" });
    navigator.share?.({ url, title: document.title }).catch(() => {});
  };

  return (
    <Dialog onOpenChange={capture}>
      {variant === "icon" ? (
        <DialogTrigger
          aria-label={triggerLabel}
          title={triggerLabel}
          className={cn(shareIconClass, triggerClassName)}
        >
          <ShareIcon size={16} />
        </DialogTrigger>
      ) : (
        <DialogTrigger
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
            "border-brand/40 text-brand hover:bg-brand/10",
            "focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none",
            triggerClassName,
          )}
        >
          <ShareIcon size={14} />
          {triggerLabel}
        </DialogTrigger>
      )}

      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="mt-1.5">{description}</DialogDescription>

        <div className="mt-5 hidden flex-col items-center gap-3 sm:flex">
          <div className="rounded-xl bg-white p-3">
            {url && (
              <QRCodeSVG
                value={url}
                size={148}
                fgColor="#18181b"
                level="M"
                aria-hidden
              />
            )}
          </div>
          <p className="text-xs text-ink-400">{t("calc.shareQrHint")}</p>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-lg border border-ink-600 bg-ink-850 p-1.5 pl-3 sm:mt-5">
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink-300">
            {url}
          </span>
          <button
            type="button"
            onClick={copy}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
              copied
                ? "text-accent"
                : "bg-ink-700 text-ink-100 hover:bg-ink-600",
            )}
          >
            {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
            {copied ? t("calc.copied") : t("calc.share")}
          </button>
        </div>

        {canNativeShare && (
          <button
            type="button"
            onClick={nativeShare}
            className={cn(secondaryAction, "mt-2.5 w-full")}
          >
            <ShareIcon size={15} />
            {t("share.shareLink")}
          </button>
        )}

        <div className="mt-4 border-t border-ink-700 pt-4 sm:mt-5 sm:pt-5">
          <p className="text-xs font-semibold tracking-wider text-ink-400 uppercase">
            {t("calc.cardTitle")}
          </p>
          {imageUrl && (
            <a
              href={imageUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-2 block overflow-hidden rounded-xl border border-ink-600"
            >
              {/* The image is the link's only content, so its alt names it. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={t("calc.cardTitle")}
                className="aspect-[1200/630] w-full bg-ink-850 object-cover"
              />
            </a>
          )}
          {canShareFiles && card.status !== "failed" && (
            <Button
              variant="brand"
              size="sm"
              onClick={shareImage}
              loading={card.status === "loading"}
              className="mt-2.5 w-full"
            >
              <ShareIcon size={15} />
              {t("share.shareImage")}
            </Button>
          )}
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={copyImage}
              disabled={copyingImage}
              className={secondaryAction}
            >
              <CopyIcon size={15} />
              {t("share.copyImage")}
            </button>
            <a
              href={imageUrl}
              download={fileName}
              onClick={() =>
                track("share_method", { subject: analyticsId, method: "image" })
              }
              className={secondaryAction}
            >
              <DownloadIcon size={15} />
              {t("calc.saveImage")}
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
