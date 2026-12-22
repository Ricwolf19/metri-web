"use client";

import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import {
  useRef,
  type ComponentType,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

import { ChevronDownIcon, type IconProps } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type CalcPickerOption<T extends string> = {
  value: T;
  label: string;
  Icon: ComponentType<IconProps>;
};

/** The id of the tab for `value`, which the panel names as its label. */
export const pickerTabId = (idBase: string, value: string) =>
  `${idBase}-tab-${value}`;

const KEY_STEP: Record<string, (i: number, n: number) => number> = {
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
};

/**
 * The tab a key moves to from `index` among `count` tabs (WAI-ARIA Tabs:
 * the arrows wrap, Home and End jump to the ends), or null for any other key.
 */
export const pickerKeyIndex = (key: string, index: number, count: number) =>
  KEY_STEP[key]?.(index, count) ?? null;

/** The 2 px lime bar that marks the current choice in both layouts. */
const Bar = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn("h-0.5 w-10 rounded-full bg-brand", className)}
  />
);

/**
 * The landing's calculator picker: one `value`, two layouts.
 *
 * From `sm` up, a tablist of icon-over-label tiles, sized to the widest label
 * and centred, a lime bar gliding under the active one (pure CSS: the list
 * exposes the index and count, the bar translates by its own width). Arrow
 * keys, Home and End move and activate (roving tabindex).
 *
 * Below `sm`, one full-width button names the current calculator and opens a
 * menu of radio items (Radix, non-modal, so the page keeps its scroll and its
 * scrollbar), the same lime bar under the button's name and the active row.
 */
export const CalcPicker = <T extends string>({
  value,
  onValueChange,
  options,
  label,
  idBase,
  panelId,
  className,
}: {
  value: T;
  onValueChange: (value: T) => void;
  options: readonly CalcPickerOption<T>[];
  /** Names the list; the phone button's kicker. */
  label: string;
  idBase: string;
  panelId: string;
  className?: string;
}) => {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const current = options[index];
  const CurrentIcon = current.Icon;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = pickerKeyIndex(event.key, index, options.length);
    if (next === null) return;
    event.preventDefault();
    tabs.current[next]?.focus();
    onValueChange(options[next].value);
  };

  return (
    <div className={className}>
      {/* Phones: a pull-down button. */}
      <div className="sm:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger className="group flex h-13 w-full items-center gap-3 rounded-card border border-ink-600 bg-ink-900 px-3.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-800 focus-visible:outline-none data-[state=open]:border-ink-500">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand text-ink-950">
              <CurrentIcon size={18} />
            </span>
            <span className="relative flex min-w-0 flex-1 flex-col justify-center self-stretch">
              <span className="font-mono text-[0.6875rem] leading-tight tracking-[0.08em] text-ink-400 uppercase">
                {label}
              </span>
              <span className="truncate text-base leading-snug font-semibold text-ink-50">
                {current.label}
              </span>
              <Bar className="absolute bottom-0 left-0" />
            </span>
            <ChevronDownIcon
              size={18}
              className="shrink-0 text-ink-400 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=open]:rotate-180"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            sideOffset={6}
            className="w-(--radix-dropdown-menu-trigger-width) min-w-0"
          >
            <DropdownMenuPrimitive.RadioGroup
              value={value}
              onValueChange={(next) => {
                const option = options.find((o) => o.value === next);
                if (option) onValueChange(option.value);
              }}
            >
              {options.map(({ value: v, label: name, Icon }) => (
                <DropdownMenuPrimitive.RadioItem
                  key={v}
                  value={v}
                  className="group flex h-12 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-base text-ink-200 transition-colors outline-none select-none data-[highlighted]:bg-ink-800 data-[highlighted]:text-ink-50 data-[state=checked]:font-semibold data-[state=checked]:text-ink-50"
                >
                  <Icon
                    size={20}
                    className="shrink-0 text-ink-400 group-data-[state=checked]:text-brand"
                  />
                  <span className="relative flex min-w-0 items-center self-stretch">
                    <span className="truncate">{name}</span>
                    <Bar className="absolute bottom-1.5 left-0 hidden group-data-[state=checked]:block" />
                  </span>
                </DropdownMenuPrimitive.RadioItem>
              ))}
            </DropdownMenuPrimitive.RadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* From `sm`: icon-over-label tiles and the gliding bar. */}
      <div className="hidden justify-center sm:flex">
        <div
          role="tablist"
          aria-label={label}
          aria-orientation="horizontal"
          onKeyDown={onKeyDown}
          className="relative inline-grid auto-cols-fr grid-flow-col border-b border-ink-600"
          style={{ "--n": options.length } as CSSProperties}
        >
          {options.map(({ value: v, label: name, Icon }, i) => {
            const selected = i === index;
            return (
              <button
                key={v}
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={pickerTabId(idBase, v)}
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => onValueChange(v)}
                className="group relative flex min-w-26 cursor-pointer flex-col items-center gap-1.5 rounded-lg px-3 pt-2.5 pb-3 text-ink-400 transition-colors duration-300 before:absolute before:inset-x-1 before:top-0.5 before:bottom-1.5 before:rounded-lg before:bg-ink-50/4 before:opacity-0 before:transition-opacity before:duration-150 after:absolute after:-bottom-px after:left-1/2 after:h-0.5 after:w-10 after:-translate-x-1/2 after:rounded-full after:bg-brand/30 after:opacity-0 after:transition-opacity after:duration-150 hover:text-ink-200 hover:before:opacity-100 hover:after:opacity-100 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none aria-selected:text-ink-50 aria-selected:after:hidden"
              >
                <Icon
                  size={24}
                  className="relative shrink-0 transition-[color,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-px group-aria-selected:-translate-y-px group-aria-selected:text-brand"
                />
                <span className="relative text-sm leading-tight font-medium whitespace-nowrap group-aria-selected:font-semibold">
                  {name}
                </span>
              </button>
            );
          })}
          <span
            aria-hidden
            data-picker-bar
            className="pointer-events-none absolute -bottom-px left-0 flex h-0.5 w-[calc(100%/var(--n))] justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(${index * 100}%)` }}
          >
            <Bar />
          </span>
        </div>
      </div>
    </div>
  );
};
