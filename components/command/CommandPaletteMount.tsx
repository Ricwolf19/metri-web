"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import type { DocsIndex } from "@/components/command/CommandPalette";

/** Dispatch this to open the palette from anywhere (`openCommandPalette`). */
const CMDK_EVENT = "metri:cmdk";

// The palette (and its 20+ command icons) is its own chunk, kept off the
// first load. It renders straight from the loaded module rather than through
// `lazy`/`next/dynamic`, because a Suspense boundary holds back what it
// reveals for up to 300 ms, which is the wait a cold ⌘K used to see.
let Palette:
  | typeof import("@/components/command/CommandPalette").CommandPalette
  | null = null;
let loading: Promise<boolean> | undefined;
const listeners = new Set<() => void>();
const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
};

/** Fetches the palette's chunk once: `true` when it is in, `false` when the
 * fetch failed (the next call tries again). */
const loadPalette = (): Promise<boolean> => {
  loading ??= import("@/components/command/CommandPalette")
    .then((m) => {
      Palette = m.CommandPalette;
      for (const onChange of listeners) onChange();
      return true;
    })
    .catch(() => {
      loading = undefined;
      return false;
    });
  return loading;
};

/**
 * Fetches the palette's chunk and mounts the palette, closed, so the first
 * ⌘K or tap opens it at once instead of waiting on the network. Runs on idle
 * after load and when a pointer, a finger or focus reaches a search button;
 * any call after the first is free, and a failed fetch is tried again on the
 * next one.
 */
export const warmCommandPalette = () => {
  void loadPalette();
};

/** Opens the palette (the header's search buttons); focus goes back to
 * `from` when it closes. */
export const openCommandPalette = (from?: HTMLElement) =>
  window.dispatchEvent(new CustomEvent(CMDK_EVENT, { detail: from }));

/**
 * Mounts the ⌘K / Ctrl+K listener globally and the palette once it is warm.
 * The palette then stays mounted, closed, between opens. `docsIndex` is built
 * server-side (in the layout) and passed in so the palette can list docs
 * without a client-side filesystem read.
 */
export const CommandPaletteMount = ({
  docsIndex,
}: {
  docsIndex: DocsIndex;
}) => {
  const [open, setOpen] = useState(false);
  const loaded = useSyncExternalStore(
    subscribe,
    () => Palette !== null,
    () => false,
  );
  // Radix hands focus back to a `Dialog.Trigger`, and the palette has none
  // (a shortcut or an event opens it), so the element to return to is kept
  // here: the button pressed, or whatever had focus when ⌘K was.
  const isOpen = useRef(false);
  const returnTo = useRef<HTMLElement | null>(null);
  useEffect(() => {
    isOpen.current = open;
  }, [open]);

  useEffect(() => {
    const show = (from: Element | null) => {
      returnTo.current = from instanceof HTMLElement ? from : null;
      setOpen(true);
      // A failed fetch drops the request, so a later warm-up never opens the
      // palette unasked and the next ⌘K opens it rather than "closing" it.
      void loadPalette().then((ready) => {
        if (!ready) setOpen(false);
      });
    };
    const openPalette = (e: Event) =>
      show((e as CustomEvent<HTMLElement | undefined>).detail ?? null);
    const onKey = (e: KeyboardEvent) => {
      // `key` is optional-chained because password managers and hotkey
      // extensions dispatch partial synthetic "keydown" objects that set
      // ctrlKey/metaKey but omit key entirely.
      if ((e.metaKey || e.ctrlKey) && e.key?.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen.current) setOpen(false);
        else show(document.activeElement);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(CMDK_EVENT, openPalette);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(CMDK_EVENT, openPalette);
    };
  }, []);

  // Warm up once the page has loaded and the main thread is free.
  useEffect(() => {
    let idle: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if (typeof requestIdleCallback === "function") {
        idle = requestIdleCallback(warmCommandPalette, { timeout: 4000 });
      } else {
        timer = setTimeout(warmCommandPalette, 1500);
      }
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle !== undefined) cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, []);

  if (!loaded || !Palette) return null;
  return (
    <Palette
      open={open}
      onOpenChange={setOpen}
      onCloseAutoFocus={(e) => {
        e.preventDefault();
        returnTo.current?.focus({ preventScroll: true });
      }}
      docsIndex={docsIndex}
    />
  );
};
