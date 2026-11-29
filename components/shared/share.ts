import { useSyncExternalStore } from "react";

/**
 * What the two share controls (`ShareButton`, `ShareResultDialog`) have in
 * common: which share sheet the device offers, and the icon-only trigger.
 * Both reads are `false` on the server and the first paint, so the HTML never
 * promises a sheet the device turns out not to have.
 */

/** Web Share support never changes while the page is open. */
const subscribe = () => () => {};

/** The native share sheet exists (phones, Safari, some desktop browsers). */
export const useNativeShare = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => typeof navigator.share === "function",
    () => false,
  );

let fileShare: boolean | undefined;
const readFileShare = (): boolean => {
  if (fileShare === undefined) {
    try {
      fileShare =
        navigator.canShare?.({
          files: [new File([""], "card.png", { type: "image/png" })],
        }) ?? false;
    } catch {
      fileShare = false;
    }
  }
  return fileShare;
};

/** The share sheet also takes a PNG, so a phone can send the card itself to
 * a chat or a story instead of a link to it. */
export const useFileShare = (): boolean =>
  useSyncExternalStore(subscribe, readFileShare, () => false);

/** The icon-only share trigger in a page header (calculators, guides). */
export const shareIconClass =
  "inline-flex h-9 w-9 items-center justify-center rounded-field border border-ink-600 bg-ink-800 text-ink-300 transition-colors hover:bg-ink-700 hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none";
