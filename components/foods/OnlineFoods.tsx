"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

import { FatSecretCredit } from "@/components/foods/FatSecretCredit";
import { FoodPanel, type PanelFood } from "@/components/foods/FoodPanel";
import { ChevronRightIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/lib/auth/client";
import { formatNumber } from "@/lib/foods/amount-text";
import {
  ONLINE_DEBOUNCE_MS,
  ONLINE_MIN_CHARS,
  onlinePanelFood,
  readOnline,
} from "@/lib/foods/online";
import type {
  OnlineFoodAnswer,
  OnlineFoodHit,
  OnlineFoodSearch,
} from "@/lib/foods/online-types";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";

/** An answer, filed under the query it answers. */
type Results =
  | {
      q: string;
      status: "done";
      foods: OnlineFoodHit[];
      page: number;
      hasMore: boolean;
      more: boolean;
    }
  | { q: string; status: "unavailable" };

const noSubscribe = () => () => {};

/** False on the server and in the hydrating render, true after: the session
 * the browser already holds must not change the HTML it hydrates. */
const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

const Rows = () => (
  <div aria-hidden className="space-y-2">
    {Array.from({ length: 3 }, (_, i) => (
      <Skeleton key={i} className="h-14 w-full rounded-xl" />
    ))}
  </div>
);

/**
 * "More foods online" under the catalogue's hits: FatSecret through this
 * site's own API (`/api/foods/search`, `/api/foods/<id>`, contract in
 * `lib/foods/online-types.ts`), for someone signed in. Asks only from three
 * letters, 500 ms after the typing stops, and cancels a question a new query
 * replaces. Any error reads "isn't available right now", never a crash or a
 * report; `food_search_off` hides the section. A hit opens a dialog with the
 * same panel as a catalogue food, but nothing to share: FatSecret's data
 * isn't stored. Signed out, one line says what signing in adds.
 */
export const OnlineFoods = ({ query }: { query: string }) => {
  const { t, locale } = useI18n();
  const { data: session, isPending } = useSession();
  const hydrated = useHydrated();
  const signedIn = Boolean(session?.user);
  const [answer, setResults] = useState<Results | null>(null);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState<OnlineFoodHit | null>(null);
  const long = query.length >= ONLINE_MIN_CHARS;

  useEffect(() => {
    if (!signedIn || hidden || !long) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void readOnline<OnlineFoodSearch>(
        `/api/foods/search?${new URLSearchParams({ q: query })}`,
        controller.signal,
      ).then((read) => {
        if (controller.signal.aborted) return;
        if (read.ok)
          setResults({
            q: query,
            status: "done",
            foods: read.data.foods,
            page: read.data.page,
            hasMore: read.data.hasMore,
            more: false,
          });
        else if (read.error === "food_search_off") setHidden(true);
        else setResults({ q: query, status: "unavailable" });
      });
    }, ONLINE_DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, signedIn, hidden, long]);

  // The answer to this query, or (while it loads) the last one's hits.
  const results = answer?.q === query ? answer : null;
  const loading = results == null;
  const stale = answer?.status === "done" ? answer.foods : [];

  const loadMore = () => {
    if (results?.status !== "done" || results.more) return;
    const page = results.page + 1;
    setResults({ ...results, more: true });
    void readOnline<OnlineFoodSearch>(
      `/api/foods/search?${new URLSearchParams({ q: results.q, page: String(page) })}`,
    ).then((read) =>
      setResults((prev) =>
        prev?.status !== "done" || prev.q !== results.q
          ? prev
          : read.ok
            ? {
                ...prev,
                foods: [...prev.foods, ...read.data.foods],
                page: read.data.page,
                hasMore: read.data.hasMore,
                more: false,
              }
            : { ...prev, hasMore: false, more: false },
      ),
    );
  };

  if (!hydrated || isPending || hidden) return null;

  if (!signedIn)
    return (
      <p className="mt-6 text-base text-ink-400">
        {t("foods.online.signIn")}{" "}
        <Link
          href={routePath("signIn", locale)}
          className="font-medium text-accent hover:underline"
        >
          {t("foods.online.signInCta")}
        </Link>
      </p>
    );

  return (
    <section className="mt-8" aria-busy={long && loading}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
        <h2 className="text-sm font-semibold tracking-wide text-ink-200 uppercase">
          {t("foods.online.title")}
        </h2>
        <FatSecretCredit />
      </div>
      <div className="mt-3">
        {!long ? (
          <p className="text-base text-ink-400">{t("foods.online.minChars")}</p>
        ) : results?.status === "unavailable" ? (
          <p className="text-base text-ink-400">
            {t("foods.online.unavailable")}
          </p>
        ) : loading && stale.length === 0 ? (
          <Rows />
        ) : (results?.foods ?? stale).length === 0 ? (
          <p className="text-base text-ink-400">
            {t("foods.online.empty", { q: query })}
          </p>
        ) : (
          <>
            <ul className="divide-y divide-ink-700 overflow-hidden rounded-card border border-ink-600 bg-ink-800">
              {(results?.foods ?? stale).map((hit) => (
                <li key={hit.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(hit)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-ink-750 focus-visible:bg-ink-750 focus-visible:outline-none sm:px-5"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold [overflow-wrap:anywhere] text-ink-50 sm:text-sm">
                        {hit.name}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-ink-400">
                        {[
                          hit.brand,
                          hit.restaurant ? t("foods.online.restaurant") : null,
                          hit.serving.text
                            ? t("foods.online.perServing", {
                                serving: hit.serving.text,
                              })
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-sm text-ink-100">
                      {formatNumber(hit.kcal, locale, 0)}{" "}
                      <span className="text-xs text-ink-400">kcal</span>
                    </span>
                    <ChevronRightIcon
                      size={16}
                      className="hidden shrink-0 text-ink-500 sm:block"
                    />
                  </button>
                </li>
              ))}
            </ul>
            {results?.status === "done" && results.hasMore && (
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                loading={results.more}
                onClick={loadMore}
              >
                {t("foods.online.more")}
              </Button>
            )}
          </>
        )}
      </div>
      <p className="mt-3 text-sm text-ink-400">{t("foods.online.note")}</p>
      <OnlineFoodDialog hit={open} onClose={() => setOpen(null)} />
    </section>
  );
};

/** A food's detail, filed under its id. */
type Detail =
  | { id: string; status: "ready"; food: PanelFood }
  | { id: string; status: "failed"; noWeight: boolean };

/** One online food: loads its detail when opened, then the panel. */
const OnlineFoodDialog = ({
  hit,
  onClose,
}: {
  hit: OnlineFoodHit | null;
  onClose: () => void;
}) => {
  const { t } = useI18n();
  const [loaded, setDetail] = useState<Detail | null>(null);
  const id = hit?.id ?? null;
  const detail = loaded?.id === id ? loaded : null;

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    void readOnline<OnlineFoodAnswer>(
      `/api/foods/${encodeURIComponent(id)}`,
      controller.signal,
    ).then((answer) => {
      if (controller.signal.aborted) return;
      setDetail(
        answer.ok
          ? { id, status: "ready", food: onlinePanelFood(answer.data.food) }
          : { id, status: "failed", noWeight: answer.error === "not_found" },
      );
    });
    return () => controller.abort();
  }, [id]);

  return (
    <Dialog open={hit != null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogTitle className="pr-8 [overflow-wrap:anywhere]">
          {hit?.name}
        </DialogTitle>
        <DialogDescription className="mt-1">
          {[hit?.brand, hit?.restaurant ? t("foods.online.restaurant") : null]
            .filter(Boolean)
            .join(" · ") || t("foods.online.title")}
        </DialogDescription>
        <div className="mt-5">
          {detail == null ? (
            <div aria-hidden className="space-y-3">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-9 w-full rounded-full" />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
              <Skeleton className="h-72 w-full rounded-card" />
              <span className="sr-only">{t("foods.online.loadingFood")}</span>
            </div>
          ) : detail.status === "failed" ? (
            <p className="text-base text-ink-300">
              {detail.noWeight
                ? t("foods.online.noWeight")
                : t("foods.online.unavailable")}
            </p>
          ) : (
            <FoodPanel food={detail.food} copySubject="online" />
          )}
        </div>
        <div className="mt-5">
          <FatSecretCredit />
        </div>
      </DialogContent>
    </Dialog>
  );
};
