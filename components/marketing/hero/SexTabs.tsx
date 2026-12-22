"use client";

import { type KeyboardEvent, useRef } from "react";

import { FemaleIcon, MaleIcon } from "@/components/icons";
import type { HeroSex } from "@/lib/body/hero-week";
import { cn } from "@/lib/utils";

const ICON = { male: MaleIcon, female: FemaleIcon } as const;

/**
 * The hero figure's sex, in the live calculator picker's look (`CalcPicker`):
 * an icon over its label on a hairline, the chosen one lime and bold with a
 * lime bar that glides under it. A radio group: the arrows move and choose,
 * and a click on the one already chosen still counts as a pick (it stops the
 * alternation), so `onPick` runs on every choice.
 */
export const SexTabs = ({
  value,
  options,
  onPick,
  label,
}: {
  value: HeroSex;
  options: readonly { value: HeroSex; label: string }[];
  onPick: (value: HeroSex) => void;
  label: string;
}) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + options.length) % options.length;
    onPick(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="relative inline-grid grid-cols-2 border-b border-ink-700"
    >
      {options.map((option, i) => {
        const Icon = ICON[option.value];
        const on = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onPick(option.value)}
            className={cn(
              "group flex min-w-20 flex-col items-center gap-1 px-3 pt-1.5 pb-2.5 text-sm transition-colors duration-200 focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none motion-reduce:transition-none",
              on
                ? "font-semibold text-ink-50"
                : "text-ink-400 hover:text-ink-200",
            )}
          >
            <Icon
              size={18}
              className={cn(
                "transition-[color,transform] duration-200 motion-reduce:transition-none",
                on
                  ? "-translate-y-px text-brand"
                  : "text-ink-500 group-hover:-translate-y-px group-hover:text-ink-300",
              )}
            />
            {option.label}
          </button>
        );
      })}
      {/* One bar, half the row wide, moved by whole halves: nothing to
          measure, and the server HTML already has it under the choice. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-px left-0 flex w-1/2 justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(${index * 100}%)` }}
      >
        <span className="h-0.5 w-8 rounded-full bg-brand" />
      </span>
    </div>
  );
};
