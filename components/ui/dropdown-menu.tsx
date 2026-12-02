"use client";

import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";

import { cn } from "@/lib/utils";

/**
 * Radix Dropdown Menu — keyboard nav, focus management and outside-click close
 * for free. Themed with ink tokens; it opens and closes with the shared
 * `animate-pop`, grown from the trigger. Used for the header account menu.
 *
 * Non-modal by default: a modal Radix menu locks the page's scroll while it
 * is open, which hides the scrollbar. Escape, an outside click and focus
 * return still work without it.
 */
export const DropdownMenu = ({
  modal = false,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) => (
  <DropdownMenuPrimitive.Root modal={modal} {...props} />
);
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

export const DropdownMenuContent = ({
  className,
  sideOffset = 8,
  align = "end",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      sideOffset={sideOffset}
      align={align}
      className={cn(
        "z-50 min-w-52 origin-(--radix-dropdown-menu-content-transform-origin) animate-pop rounded-card border border-ink-600 bg-ink-850 p-1.5 shadow-2xl focus:outline-none",
        className,
      )}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
);

export const DropdownMenuItem = ({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item>) => (
  <DropdownMenuPrimitive.Item
    className={cn(
      "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-200 transition-colors outline-none select-none data-[highlighted]:bg-ink-800 data-[highlighted]:text-ink-50 data-[highlighted]:shadow-[inset_2px_0_0_rgb(var(--brand))]",
      className,
    )}
    {...props}
  />
);

export const DropdownMenuLabel = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div className={cn("px-3 py-2", className)} {...props} />
);

export const DropdownMenuSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) => (
  <DropdownMenuPrimitive.Separator
    className={cn("my-1 h-px bg-ink-600", className)}
    {...props}
  />
);
