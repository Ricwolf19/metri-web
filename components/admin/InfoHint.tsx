"use client";

import { useRef, useState } from "react";

import { InfoIcon } from "@/components/icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ExplainerDetail } from "@/lib/analytics/explainers/types";
import { cn } from "@/lib/utils";

const SECTIONS = [
  ["what", "What it shows"],
  ["how", "How it's calculated"],
  ["why", "Why it matters"],
  ["read", "How to read it"],
  ["example", "Example"],
] as const satisfies readonly (readonly [keyof ExplainerDetail, string])[];

/**
 * An ⓘ beside a figure's name that explains the figure. Hover or keyboard
 * focus shows `summary` in a tooltip; a click or a tap opens a dialog with the
 * full explanation, so a touch screen, which has no hover, still gets all of
 * it. The button is named "About {label}" for screen readers.
 *
 * Generic: the caller brings the copy (admin cards resolve theirs from
 * `lib/analytics/explainers` on the server, see
 * `components/admin/InfoTitle.tsx`). The dialog mounts on first open, so a page with
 * dozens of hints carries no dialog trees until one is asked for. Needs a
 * `TooltipProvider` above it (the admin shell has one).
 */
export const InfoHint = ({
  label,
  summary,
  detail,
  className,
}: {
  /** The figure's name as the page prints it: the dialog title. */
  label: string;
  /** One sentence, for the tooltip and under the dialog title. */
  summary: string;
  detail: ExplainerDetail;
  /** Placement only (margins); the look is fixed. */
  className?: string;
}) => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  // What Radix asks for (hover after the delay, keyboard focus).
  const [tip, setTip] = useState(false);
  // A press (mouse, pen or finger) asks for the dialog, so the tooltip stands
  // down until a mouse comes back or the keyboard focuses the button. Without
  // it, closing the dialog, which returns focus here, pops the tooltip up
  // under a pointer that is somewhere else (Radix opens on any focus that a
  // press on this button didn't cause, and the press that closed the dialog
  // was on its close button or overlay), and a tap's emulated hover can leave
  // a tooltip over the dialog. The tooltip is
  // closed by control, never by `disabled`: toggling `disabled` on a focused
  // button drops its focus, so Escape would no longer return to it.
  const [pressed, setPressed] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Tooltip open={tip && !open && !pressed} onOpenChange={setTip}>
        <TooltipTrigger asChild>
          <button
            ref={button}
            type="button"
            aria-label={`About ${label}`}
            aria-haspopup="dialog"
            onPointerDown={() => setPressed(true)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setPressed(false);
            }}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible"))
                setPressed(false);
            }}
            onClick={() => {
              setMounted(true);
              setOpen(true);
            }}
            className={cn(
              "relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-500 transition-colors after:absolute after:-inset-1 hover:text-ink-100 focus-visible:text-ink-100 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none",
              className,
            )}
          >
            <InfoIcon aria-hidden size={15} />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top">{summary}</TooltipContent>
      </Tooltip>
      {mounted ? (
        // Radix moves focus into the dialog as it opens (its close button,
        // the only control). On close it would hand focus to a
        // `DialogTrigger`, and this button isn't one (the dialog mounts
        // later), so focus would drop to the page: hand it back here.
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            className="max-w-lg"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              button.current?.focus({ preventScroll: true });
            }}
          >
            <DialogTitle className="pr-10">{label}</DialogTitle>
            <DialogDescription className="mt-1.5 text-base sm:text-sm">
              {summary}
            </DialogDescription>
            <div className="mt-5 space-y-4 border-t border-ink-700 pt-5">
              {SECTIONS.map(([key, heading]) => (
                <section key={key}>
                  <h3 className="text-sm font-semibold text-ink-100">
                    {heading}
                  </h3>
                  <p className="mt-1 text-base leading-relaxed text-ink-300 sm:text-sm">
                    {detail[key]}
                  </p>
                </section>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
};
