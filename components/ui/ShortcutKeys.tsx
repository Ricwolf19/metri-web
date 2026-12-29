"use client";

import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

/** A key as printed on its cap; `"mod"` is ⌘ on Apple devices, Ctrl elsewhere. */
type ShortcutKey = "mod" | (string & {});

type ModKey = "⌘" | "Ctrl";

/** The platform never changes while the page is open. */
const subscribe = () => () => {};

const readModKey = (): ModKey => {
  // `userAgentData` (Chromium) says "macOS"; elsewhere `platform` says
  // "MacIntel" (macOS, and iPadOS asking for desktop sites), "iPhone", "iPad".
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const platform = nav.userAgentData?.platform || nav.platform;
  return /mac|iphone|ipad|ipod/i.test(platform) ? "⌘" : "Ctrl";
};

/** ⌘ or Ctrl for this device; `null` on the server and the first paint, so
 * the HTML never guesses a platform. */
const useModKey = (): ModKey | null =>
  useSyncExternalStore(subscribe, readModKey, () => null);

/**
 * A keyboard shortcut as small mono keycaps (`["mod", "K"]` → ⌘ K on a Mac,
 * Ctrl K elsewhere). Decorative: the control it labels says the shortcut in
 * `aria-keyshortcuts`. A shortcut with "mod" renders nothing until the
 * browser has said which platform it is, and every keycap hides on touch-only
 * devices (`touch:`), which have no keyboard to press it on. Copy never spells
 * a shortcut out, since the key depends on the device.
 */
export const ShortcutKeys = ({
  keys,
  className,
}: {
  keys: ShortcutKey[];
  className?: string;
}) => {
  const mod = useModKey();
  if (keys.includes("mod") && !mod) return null;
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 gap-1 touch:hidden", className)}
    >
      {keys.map((key) => (
        <kbd
          key={key}
          className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-ink-600 bg-ink-800 px-1 font-mono text-[11px] leading-none font-medium text-ink-400"
        >
          {key === "mod" ? mod : key}
        </kbd>
      ))}
    </span>
  );
};
