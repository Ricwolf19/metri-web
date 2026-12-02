"use client";

import { usePathname } from "next/navigation";

import { searchTrigger } from "@/components/command/trigger";
import { SearchIcon } from "@/components/icons";
import { ShortcutKeys } from "@/components/ui/ShortcutKeys";
import { useT } from "@/lib/i18n";
import { isChromelessPath } from "@/lib/i18n/routes";

/**
 * Desktop's way into the ⌘K palette (from `lg` up): a quiet pill in the
 * top-right corner, just under the header, with the shortcut, so the bar
 * keeps its room. Static (no ring, nothing to collapse); below `lg` the
 * header's search icon (`SearchButton`) takes over.
 */
export const SearchCorner = () => {
  const t = useT();
  const pathname = usePathname() ?? "/";
  if (isChromelessPath(pathname)) return null;
  return (
    <button
      {...searchTrigger}
      className="fixed top-[4.5rem] right-4 z-40 hidden items-center gap-2 rounded-full border border-ink-600 bg-ink-900/90 py-1.5 pr-1.5 pl-3 text-sm text-ink-300 shadow-lg backdrop-blur transition-colors hover:border-ink-500 hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none lg:inline-flex print:hidden"
    >
      <SearchIcon size={16} className="text-brand" />
      {t("cmd.open")}
      <ShortcutKeys keys={["mod", "K"]} />
    </button>
  );
};
