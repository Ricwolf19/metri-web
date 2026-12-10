"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { SearchIcon, XIcon } from "@/components/icons";
import { ScrollHint } from "@/components/ui/ScrollHint";
import { ShortcutKeys } from "@/components/ui/ShortcutKeys";
import { useSession } from "@/lib/auth/client";
import {
  type Command,
  type CommandDoc,
  type CommandGroup,
  GROUP_LABEL,
  buildCommands,
} from "@/lib/commands/registry";
import type { Locale } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n";
import { haystackMatches, searchHaystack, searchQuery } from "@/lib/search";
import { cn } from "@/lib/utils";

const ORDER: CommandGroup[] = [
  "pages",
  "calculators",
  "docs",
  "exercises",
  "account",
];

export type DocsIndex = Record<Locale, CommandDoc[]>;

/** A visible row and its place in the order the arrow keys walk. */
type Row = { command: Command; index: number };

/**
 * Keeps the panel inside the visual viewport, the part of the screen the
 * on-screen keyboard leaves (`dvh` doesn't shrink for it on iOS or Android),
 * so the list scrolls above the keyboard instead of under it.
 */
const fitAboveKeyboard = (node: HTMLDivElement | null) => {
  const viewport = window.visualViewport;
  if (!node || !viewport) return;
  const fit = () =>
    node.style.setProperty("--visible-height", `${viewport.height}px`);
  fit();
  viewport.addEventListener("resize", fit);
  return () => viewport.removeEventListener("resize", fit);
};

/**
 * ⌘K command palette — jump to any page, calculator or account section. Keyboard
 * driven (↑/↓ to move, ↵ to open, Esc to close) with hover, click and tap.
 * Commands come from the scalable `buildCommands` registry, each normalized
 * for search once per list, so a keystroke only compares strings. Focus stays
 * in the input (Tab reaches only the close button): it is an ARIA combobox
 * and the active row is its `aria-activedescendant`, so a screen reader
 * follows the arrow keys. Below `sm` the panel hangs from the top of the
 * screen, full width.
 */
export const CommandPalette = ({
  open,
  onOpenChange,
  onCloseAutoFocus,
  docsIndex,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where focus goes once it has closed (Radix's `onCloseAutoFocus`). */
  onCloseAutoFocus: (event: Event) => void;
  docsIndex: DocsIndex;
}) => {
  const { t, locale } = useI18n();
  const signedIn = !!useSession().data;
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const listId = `${uid}-list`;
  const optionId = (id: string) => `${uid}-opt-${id}`;

  // The palette stays mounted between opens, so each open starts fresh here,
  // while rendering it (an effect would paint the last query first).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setActive(0);
    }
  }

  const entries = useMemo(
    () =>
      buildCommands(t, locale, { signedIn, docs: docsIndex[locale] }).map(
        (command) => ({
          command,
          haystack: searchHaystack(command.label, command.keywords),
        }),
      ),
    [t, locale, signedIn, docsIndex],
  );

  const needle = searchQuery(query);
  const { groups, options } = useMemo(() => {
    const byGroup = new Map<CommandGroup, Command[]>();
    for (const { command, haystack } of entries) {
      if (!haystackMatches(haystack, needle)) continue;
      const items = byGroup.get(command.group) ?? [];
      items.push(command);
      byGroup.set(command.group, items);
    }
    // Numbered in the order they show, which is the order arrows walk.
    const options: Command[] = [];
    const groups = ORDER.flatMap((group) => {
      const items = byGroup.get(group);
      if (!items) return [];
      return [
        {
          group,
          items: items.map(
            (command): Row => ({ command, index: options.push(command) - 1 }),
          ),
        },
      ];
    });
    return { groups, options };
  }, [entries, needle]);

  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (command?: Command) => {
    if (!command) return;
    onOpenChange(false);
    router.push(command.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(options[active]);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 animate-fade bg-ink-950/70 backdrop-blur-sm" />
        <Dialog.Content
          ref={fitAboveKeyboard}
          onCloseAutoFocus={onCloseAutoFocus}
          className="fixed inset-x-2 top-2 z-50 flex max-h-[calc(var(--visible-height,100dvh)-1rem)] origin-top animate-pop flex-col overflow-hidden rounded-card border border-ink-600 bg-ink-900 shadow-2xl focus:outline-none sm:inset-x-0 sm:top-[12vh] sm:mx-auto sm:max-h-[76vh] sm:w-[calc(100%-2rem)] sm:max-w-xl"
        >
          <Dialog.Title className="sr-only">{t("cmd.title")}</Dialog.Title>
          <Dialog.Description className="sr-only">
            {t("cmd.hint")}
          </Dialog.Description>
          <div className="flex shrink-0 items-center gap-3 border-b border-ink-700 pr-1.5 pl-4 focus-within:border-brand/55 sm:pr-3">
            <SearchIcon size={18} className="shrink-0 text-ink-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={t("cmd.placeholder")}
              aria-label={t("cmd.placeholder")}
              role="combobox"
              aria-expanded={options.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={
                options[active] ? optionId(options[active].id) : undefined
              }
              enterKeyHint="go"
              className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink-50 placeholder:truncate placeholder:text-ink-400 focus:outline-none sm:h-12"
            />
            {/* Esc on a keyboard, a cross on a touch screen. */}
            <Dialog.Close
              aria-label={t("nav.close")}
              aria-keyshortcuts="Escape"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-field text-ink-400 transition-colors hover:bg-ink-800 hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none sm:pointer-fine:size-auto sm:pointer-fine:p-1"
            >
              <ShortcutKeys keys={["Esc"]} />
              <XIcon size={20} className="hidden touch:block" />
            </Dialog.Close>
          </div>

          <p className="sr-only" aria-live="polite">
            {query
              ? options.length === 0
                ? t("cmd.empty")
                : t("common.resultsCount", { count: options.length })
              : ""}
          </p>
          {/* Scroll padding the fade's length keeps the option that arrow
              keys bring into view clear of the edge fades. */}
          <ScrollHint axis="y" className="flex min-h-0 flex-col">
            <div
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label={t("cmd.title")}
              className="min-h-0 scroll-py-(--scroll-fade-size) overflow-y-auto overscroll-contain p-2 sm:max-h-[min(60vh,24rem)]"
            >
              {groups.length === 0 ? (
                <p
                  role="presentation"
                  className="px-3 py-8 text-center text-sm text-ink-400"
                >
                  {t("cmd.empty")}
                </p>
              ) : (
                groups.map(({ group, items }) => (
                  <div
                    key={group}
                    role="group"
                    aria-labelledby={`${uid}-group-${group}`}
                    className="mb-1"
                  >
                    <p
                      id={`${uid}-group-${group}`}
                      className="px-3 py-1.5 font-mono text-[10px] tracking-widest text-ink-500 uppercase"
                    >
                      {t(GROUP_LABEL[group])}
                    </p>
                    {items.map(({ command, index }) => {
                      const isActive = index === active;
                      const Icon = command.icon;
                      return (
                        <button
                          key={command.id}
                          id={optionId(command.id)}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          tabIndex={-1}
                          data-active={isActive || undefined}
                          onClick={() => go(command)}
                          onMouseMove={() => setActive(index)}
                          className={cn(
                            "flex min-h-11 w-full items-center gap-3 rounded-field px-3 py-2 text-left text-base transition-colors sm:text-sm",
                            isActive
                              ? "bg-ink-800 text-ink-50 shadow-[inset_2px_0_0_rgb(var(--brand))]"
                              : "text-ink-300",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                              isActive
                                ? "bg-brand/10 text-brand"
                                : "bg-ink-800 text-ink-400",
                            )}
                          >
                            <Icon size={15} />
                          </span>
                          <span className="flex-1 truncate">
                            {command.label}
                          </span>
                          {isActive && <ShortcutKeys keys={["↵"]} />}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </ScrollHint>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
