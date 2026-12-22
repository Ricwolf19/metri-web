"use client";

import {
  meterWidth,
  REGION_KEY,
  STATUS_BG,
  STATUS_KEY,
  STATUS_TEXT,
} from "@/components/marketing/hero/paint";
import type { HeroRegion } from "@/lib/body/hero-week";
import { useI18n } from "@/lib/i18n";
import { intlLocale } from "@/lib/i18n/config";
import { muscleHeadKey } from "@/lib/training/muscles";
import { WEEKLY_SET_TARGET } from "@/lib/training/muscle-load";
import { cn } from "@/lib/utils";

/** The sets meter: the 10–20 target band dashed over the track. */
export const SetsMeter = ({
  sets,
  status,
  className,
}: Pick<HeroRegion, "sets" | "status"> & { className?: string }) => (
  <span
    aria-hidden
    className={cn("relative block h-1.5 rounded-full bg-ink-700", className)}
  >
    <span className="absolute inset-y-[-3px] left-[40%] w-[40%] border-x border-dashed border-ink-500/80" />
    <span
      className={cn(
        "absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-500 ease-out",
        STATUS_BG[status],
      )}
      style={{ width: meterWidth(sets) }}
    />
  </span>
);

/** "Today", "3 d ago", "Not trained yet": the app's last-trained words. */
export const useLastTrained = () => {
  const { t } = useI18n();
  return (days: number | null) =>
    days == null
      ? t("body.never")
      : days === 0
        ? t("hero.map.today")
        : t("body.daysAgo", { n: days });
};

export const useSetsFormat = () => {
  const { locale } = useI18n();
  const nf = new Intl.NumberFormat(intlLocale(locale), {
    maximumFractionDigits: 1,
  });
  return (n: number) => nf.format(n);
};

/**
 * One muscle's day, as the app's muscle detail reads it: its sets this week
 * against the target, its state, fatigue and when it was last trained, and
 * each head when the drawing folds several into one shape.
 */
export const MuscleCard = ({
  slug,
  region,
  className,
}: {
  slug: string;
  region: HeroRegion;
  className?: string;
}) => {
  const { t } = useI18n();
  const last = useLastTrained();
  const num = useSetsFormat();
  return (
    <div
      className={cn(
        "rounded-xl border border-ink-500/40 bg-ink-800/85 p-3.5 shadow-[0_20px_40px_-16px_rgb(0_0_0/0.9)] backdrop-blur-lg",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-base font-semibold text-ink-50">
          {t(REGION_KEY[slug])}
        </span>
        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium tracking-wide whitespace-nowrap",
            STATUS_TEXT[region.status],
          )}
        >
          {t(STATUS_KEY[region.status])}
        </span>
      </div>
      <SetsMeter sets={region.sets} status={region.status} className="mt-3" />
      <div className="mt-2 flex justify-between gap-3 font-mono text-[11px] text-ink-300">
        <span>
          <b className="font-semibold text-ink-50">
            {t("body.setsPerWeek", { n: num(region.sets) })}
          </b>
        </span>
        <span>
          {WEEKLY_SET_TARGET.min}–{WEEKLY_SET_TARGET.max}
        </span>
      </div>
      <dl className="mt-2.5 grid gap-1 border-t border-ink-600 pt-2.5 text-sm text-ink-300">
        <div className="flex justify-between gap-3">
          <dt>{t("body.view.fatigue")}</dt>
          <dd className="font-mono text-xs font-semibold text-ink-50">
            {region.fatigue}%
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>{t("hero.map.lastTrained")}</dt>
          <dd className="font-mono text-xs font-semibold text-ink-50">
            {last(region.daysSince)}
          </dd>
        </div>
        {region.heads.length > 1 &&
          region.heads.map(({ head, sets }) => (
            <div key={head} className="flex justify-between gap-3 text-ink-400">
              <dt>{t(muscleHeadKey(head))}</dt>
              <dd className="font-mono text-xs text-ink-200">{num(sets)}</dd>
            </div>
          ))}
      </dl>
    </div>
  );
};
