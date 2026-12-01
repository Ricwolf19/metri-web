"use client";

import * as SelectPrimitive from "@radix-ui/react-select";

import { CheckIcon, ChevronRightIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** Radix Select, themed with ink tokens — a drop-in for native `<select>`. The
 * list opens and closes with the shared `animate-pop`, grown from the
 * trigger. */
export const Select = SelectPrimitive.Root;
export const SelectValue = SelectPrimitive.Value;

export const SelectTrigger = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger>) => (
  <SelectPrimitive.Trigger
    className={cn(
      "flex h-11 w-full items-center justify-between gap-2 rounded-field border border-ink-600 bg-ink-900 px-4 text-sm text-ink-50 transition-colors",
      "data-[placeholder]:text-ink-400",
      "focus-visible:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none data-[state=open]:border-brand/60",
      "disabled:cursor-not-allowed disabled:opacity-60",
      className,
    )}
    {...props}
  >
    {/* The chosen value ends in an ellipsis on a narrow screen; the open list
        shows it whole. */}
    <span className="min-w-0 flex-1 truncate text-left">{children}</span>
    <SelectPrimitive.Icon asChild>
      <ChevronRightIcon size={16} className="shrink-0 rotate-90 text-ink-400" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
);

export const SelectContent = ({
  className,
  children,
  position = "popper",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      position={position}
      className={cn(
        "relative z-50 max-h-[min(18rem,var(--radix-select-content-available-height))] min-w-[8rem] origin-(--radix-select-content-transform-origin) animate-pop overflow-hidden rounded-card border border-ink-600 bg-ink-800 text-ink-100 shadow-xl",
        position === "popper" &&
          "w-[var(--radix-select-trigger-width)] data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.Viewport className="p-1">
        {children}
      </SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
);

export const SelectItem = ({
  className,
  children,
  description,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item> & {
  /** A second, quieter line under the label. Kept out of `ItemText`, so the
   * closed trigger shows the label alone. */
  description?: string;
}) => (
  <SelectPrimitive.Item
    className={cn(
      "relative flex w-full cursor-pointer items-center rounded-lg py-2 pr-2.5 pl-8 text-sm [overflow-wrap:anywhere] outline-none select-none",
      "focus:bg-ink-700 focus:text-ink-50 focus:shadow-[inset_2px_0_0_rgb(var(--brand))] data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-4 w-4 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <CheckIcon size={15} />
      </SelectPrimitive.ItemIndicator>
    </span>
    {description ? (
      <span className="flex min-w-0 flex-col gap-0.5">
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
        <span className="text-xs leading-snug text-ink-400">{description}</span>
      </span>
    ) : (
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    )}
  </SelectPrimitive.Item>
);
