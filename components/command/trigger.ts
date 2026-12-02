import {
  openCommandPalette,
  warmCommandPalette,
} from "@/components/command/CommandPaletteMount";

/** What every way into the palette shares: open on press, and fetch the
 * palette as soon as a press looks likely, so it opens at once. */
export const searchTrigger = {
  type: "button",
  "aria-keyshortcuts": "Meta+K Control+K",
  onClick: (e: React.MouseEvent<HTMLButtonElement>) =>
    openCommandPalette(e.currentTarget),
  onPointerEnter: warmCommandPalette,
  onFocus: warmCommandPalette,
  onTouchStart: warmCommandPalette,
} as const;
