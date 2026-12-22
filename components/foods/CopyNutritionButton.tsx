"use client";

import { useState } from "react";

import { CheckIcon, ChevronDownIcon, CopyIcon } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/toast";
import { track } from "@/lib/analytics/track";
import {
  COPY_FORMATS,
  type CopyFood,
  type CopyFormat,
  formatCopy,
} from "@/lib/foods/copy";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/** The button copies the Markdown for an AI chat; the menu holds only the
 * other formats, so no choice appears twice. One pattern for every label:
 * "Copy for AI", "Copy as text", "Copy as JSON". */
const MAIN_FORMAT: CopyFormat = "markdown";
const MENU_FORMATS = COPY_FORMATS.filter((format) => format !== MAIN_FORMAT);

const MENU_LABEL: Record<
  Exclude<CopyFormat, typeof MAIN_FORMAT>,
  { name: TranslationKey; hint: TranslationKey }
> = {
  text: { name: "foods.copyText", hint: "foods.copyTextHint" },
  json: { name: "foods.copyJson", hint: "foods.copyJsonHint" },
};

const COPIED: Record<CopyFormat, TranslationKey> = {
  markdown: "foods.copiedMarkdown",
  text: "foods.copiedText",
  json: "foods.copiedJson",
};

/** One half of the split button: the copy itself, or the format menu. The
 * pair shares one 32 px secondary face (the `sm` button) split by a
 * hairline; each half's ring sits inside it, and on a touch screen each
 * half's tap area is 44 px tall. */
const segment =
  "relative inline-flex items-center text-[0.8125rem] font-medium text-ink-50 transition-colors hover:bg-ink-700 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none focus-visible:ring-inset pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-full pointer-coarse:after:min-h-11 pointer-coarse:after:-translate-y-1/2";

/** The old way, for a browser without the async clipboard (or one that
 * refuses it): a selected, off-screen textarea and `execCommand`. Still
 * inside the click, so iOS Safari allows it. */
const copyByCommand = (text: string): boolean => {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  area.style.fontSize = "16px";
  document.body.appendChild(area);
  area.select();
  area.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
};

/**
 * Copies a food's full nutrition at the amount on screen: "Copy for AI" (a
 * Markdown table) on the button, plain text or the app's import JSON in its
 * menu
 * (`lib/foods/copy.ts`). The text is built inside the click and handed to the
 * clipboard at once, the user gesture iOS Safari requires; a toast confirms.
 */
export const CopyNutritionButton = ({
  food,
  subject,
  className,
}: {
  food: CopyFood;
  /** Goes into the analytics event ("catalog", "online"). */
  subject: string;
  className?: string;
}) => {
  const { t, locale } = useI18n();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = (format: CopyFormat) => {
    const text = formatCopy(format, food, t, locale);
    const done = (ok: boolean) => {
      if (!ok) {
        toast({ title: t("foods.copyFailed"), variant: "error" });
        return;
      }
      track("food_copied", { subject, format });
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
      toast({ title: t(COPIED[format]), variant: "success" });
    };
    if (!navigator.clipboard?.writeText) {
      done(copyByCommand(text));
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => done(true),
      () => done(copyByCommand(text)),
    );
  };

  return (
    <div
      className={cn(
        "inline-flex h-8 items-stretch rounded-field border border-ink-600 bg-ink-800",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => copy(MAIN_FORMAT)}
        className={cn(segment, "gap-1.5 rounded-l-[inherit] px-3")}
      >
        {copied ? (
          <CheckIcon size={14} className="animate-check-in text-brand" />
        ) : (
          <CopyIcon size={14} className="text-ink-300" />
        )}
        {t("foods.copy")}
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("foods.copyFormats")}
          title={t("foods.copyFormats")}
          className={cn(
            segment,
            "w-8 justify-center rounded-r-[inherit] border-l border-ink-600 text-ink-300 hover:text-ink-50 data-[state=open]:bg-ink-700 data-[state=open]:text-ink-50",
          )}
        >
          <ChevronDownIcon size={14} />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64">
          {MENU_FORMATS.map((format) => (
            <DropdownMenuItem
              key={format}
              onSelect={() => copy(format)}
              className="flex-col items-start gap-0.5"
            >
              <span className="text-sm font-medium text-ink-50">
                {t(MENU_LABEL[format].name)}
              </span>
              <span className="text-xs text-ink-400">
                {t(MENU_LABEL[format].hint)}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
