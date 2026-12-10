"use client";

import type { ComponentType } from "react";

import {
  BookIcon,
  CameraIcon,
  CutleryIcon,
  DropletsIcon,
  DumbbellIcon,
  type IconProps,
  PlayIcon,
  PlusIcon,
  ScaleIcon,
  SearchIcon,
} from "@/components/icons";
import {
  MockLabel,
  MockSearchField,
  MockSheet,
} from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

type Hit = {
  title: TranslationKey;
  icon: ComponentType<IconProps>;
};

/** The last picks, newest first: today's lift and the guide the carousel
 * offered, each with its kind. */
const RECENT: (Hit & { kind: TranslationKey })[] = [
  {
    title: "tour.mock.train.exercise",
    kind: "tour.mock.palette.kindExercise",
    icon: DumbbellIcon,
  },
  {
    title: "tour.mock.home.guide1Title",
    kind: "tour.mock.palette.kindGuide",
    icon: BookIcon,
  },
];

/** The quick actions (`catalog.ts`), in their order. */
const ACTIONS: Hit[] = [
  {
    title: "tour.mock.palette.train",
    icon: PlayIcon,
  },
  {
    title: "tour.mock.palette.food",
    icon: CutleryIcon,
  },
  {
    title: "tour.mock.palette.water",
    icon: DropletsIcon,
  },
  {
    title: "tour.mock.palette.checkin",
    icon: ScaleIcon,
  },
  {
    title: "tour.mock.palette.photo",
    icon: CameraIcon,
  },
  {
    title: "tour.mock.palette.program",
    icon: PlusIcon,
  },
];

/** One row (`SpotlightRow`): a glyph in a disc (lime for an action), the
 * title and its kind on a line under it. */
const Row = ({
  hit,
  kind,
  action,
}: {
  hit: Hit;
  kind: TranslationKey;
  action: boolean;
}) => {
  const t = useT();
  const Icon = hit.icon;
  return (
    <div className="flex min-h-[34px] items-center gap-2 px-1.5 py-1">
      <span
        className={cn(
          "flex h-[25px] w-[25px] shrink-0 items-center justify-center rounded-full bg-ink-800",
          action ? "text-brand" : "text-ink-400",
        )}
      >
        <Icon size={12} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11px] leading-[14px] font-semibold text-ink-50">
          {t(hit.title)}
        </span>
        <span className="block truncate text-[8.5px] leading-[11px] text-ink-400">
          {t(kind)}
        </span>
      </span>
    </div>
  );
};

/**
 * What a pull at the top of a tab says once letting go opens the palette
 * (`PullIndicator`, armed): "Release to search" in the accent colour beside
 * the magnifier, a solid band over the top of the content. Lay it over the
 * screen under the status bar; `shown` fades it in a few px down. Only a tab
 * has the pull: never draw it, or the palette, over a nested screen (Guides &
 * tools, a workout).
 */
export const PullBand = ({
  shown,
  instant,
}: {
  shown: boolean;
  instant: boolean;
}) => {
  const t = useT();
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 top-6 z-20 flex min-h-[34px] items-center justify-center gap-1.5 border-b border-ink-800 bg-ink-900 px-3.5 py-2 text-[10px] font-semibold text-brand",
        !instant && "transition-[opacity,translate] duration-200 ease-out",
        shown ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
      )}
    >
      <SearchIcon size={11} className="shrink-0" />
      <span className="truncate">{t("tour.mock.palette.release")}</span>
    </div>
  );
};

/**
 * The spotlight (`SpotlightPalette` in a `<Sheet fill>` titled Search, at
 * 92 %; a sheet that fills its stop can grow, so its chevron offers the full
 * screen): a plain list of rows under small headers, nothing typed yet, so
 * the last picks and the quick actions, the way back to it in a line, and the
 * search field at the bottom, in the thumb's reach. The pull is the only way
 * in: Search left the gear's menu.
 */
export const SpotlightSheet = ({
  shown,
  instant,
}: {
  shown: boolean;
  instant: boolean;
}) => {
  const t = useT();
  return (
    <MockSheet
      shown={shown}
      instant={instant}
      title={t("tour.mock.palette.title")}
      resizable
      className="h-[92%]"
    >
      <div className="min-h-0 flex-1 overflow-hidden px-2 pt-1.5">
        <MockLabel className="mb-0.5 px-1.5">
          {t("tour.mock.palette.recent")}
        </MockLabel>
        {RECENT.map((hit) => (
          <Row key={hit.title} hit={hit} kind={hit.kind} action={false} />
        ))}
        <MockLabel className="mt-2 mb-0.5 px-1.5">
          {t("tour.mock.palette.actions")}
        </MockLabel>
        {ACTIONS.map((hit) => (
          <Row
            key={hit.title}
            hit={hit}
            kind="tour.mock.palette.kindAction"
            action
          />
        ))}
        <p className="mt-1.5 px-1.5 text-[8.5px] leading-[12px] text-ink-300">
          {t("tour.mock.palette.hint")}
        </p>
      </div>
      <div className="shrink-0 border-t border-ink-800 px-3.5 pt-2 pb-4">
        <MockSearchField
          placeholder={t("tour.mock.palette.placeholder")}
          focused
        />
      </div>
    </MockSheet>
  );
};
