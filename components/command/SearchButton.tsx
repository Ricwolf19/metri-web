"use client";

import { searchTrigger } from "@/components/command/trigger";
import { SearchIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The header's way into the ⌘K palette below `lg`: a search icon, its face
 * the size of the language and menu buttons beside it and its tap area 44 px.
 * From `lg` up the bar keeps its room (Spanish fills it) and `SearchCorner`
 * opens the palette instead.
 */
export const SearchButton = () => {
  const t = useT();
  return (
    <button
      {...searchTrigger}
      aria-label={t("cmd.open")}
      className={cn(
        buttonVariants({ variant: "secondary", size: "icon" }),
        // 32 px like the header's other controls, a 44 px tap area around it.
        "relative size-8 before:absolute before:-inset-1.5 lg:hidden",
      )}
    >
      <SearchIcon size={18} />
    </button>
  );
};
