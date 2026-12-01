"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";

import { cn } from "@/lib/utils";

/**
 * Radix Tooltip, themed with ink tokens: a short line on mouse hover or
 * keyboard focus. A touch screen has no hover, so a tooltip is never the only
 * way to reach what it says (the admin ⓘ opens the same copy in a dialog on
 * click, see `components/admin/InfoHint.tsx`). One `TooltipProvider` wraps a
 * surface (the admin shell), so moving from one tooltip to the next skips the
 * delay. Content portals to the body and flips or shifts to stay on screen.
 * It fades in after the delay and out on close (Radix keeps it mounted for
 * the exit); an instant open, from one tooltip to the next, doesn't fade.
 */
export const TooltipProvider = ({
  delayDuration = 250,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) => (
  <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
);

export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export const TooltipContent = ({
  className,
  sideOffset = 6,
  collisionPadding = 12,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      className={cn(
        "z-50 max-w-xs rounded-field border border-ink-600 bg-ink-850 px-3 py-2 text-sm leading-snug text-ink-100 shadow-xl data-[state=closed]:[animation:metri-overlay-out_0.1s_ease-in_forwards] data-[state=delayed-open]:[animation:metri-overlay-in_0.15s_ease-out] data-[state=instant-open]:[animation:metri-overlay-in_0.15s_ease-out]",
        className,
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
);
