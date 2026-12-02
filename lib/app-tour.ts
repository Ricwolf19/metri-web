import type { ComponentType } from "react";

import {
  AppleIcon,
  BookIcon,
  DumbbellIcon,
  HomeIcon,
  type IconProps,
  TrendingUpIcon,
} from "@/components/icons";
import type { TranslationKey } from "@/lib/i18n/en";

export type TourStepId = "home" | "train" | "metrics" | "nutrition" | "guides";

export type TourStep = {
  id: TourStepId;
  icon: ComponentType<IconProps>;
  /** The step's short name, on the tour's tabs and step cards. */
  labelKey: TranslationKey;
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
  pointKeys: [TranslationKey, TranslationKey, TranslationKey];
  /** Real capture under `public/images/app-screenshots/`; null = CSS mockup. */
  image: string | null;
};

/**
 * The tour of the mobile app, in the app's own order: its four tabs (mirrors
 * `src/app/(tabs)/_layout.tsx` in the mobile repo; Train shows the workout it
 * starts), then Guides & tools, the nested screen behind the book in every
 * tab's header (`src/app/explore.tsx`), which is no tab.
 */
export const TOUR_STEPS: TourStep[] = [
  {
    id: "home",
    icon: HomeIcon,
    labelKey: "tour.tab.home",
    titleKey: "tour.home.title",
    bodyKey: "tour.home.body",
    pointKeys: ["tour.home.p1", "tour.home.p2", "tour.home.p3"],
    image: null,
  },
  {
    id: "train",
    icon: DumbbellIcon,
    labelKey: "tour.tab.train",
    titleKey: "tour.train.title",
    bodyKey: "tour.train.body",
    pointKeys: ["tour.train.p1", "tour.train.p2", "tour.train.p3"],
    image: null,
  },
  {
    id: "metrics",
    icon: TrendingUpIcon,
    labelKey: "tour.tab.metrics",
    titleKey: "tour.metrics.title",
    bodyKey: "tour.metrics.body",
    pointKeys: ["tour.metrics.p1", "tour.metrics.p2", "tour.metrics.p3"],
    image: null,
  },
  {
    id: "nutrition",
    icon: AppleIcon,
    labelKey: "tour.tab.nutrition",
    titleKey: "tour.nutrition.title",
    bodyKey: "tour.nutrition.body",
    pointKeys: ["tour.nutrition.p1", "tour.nutrition.p2", "tour.nutrition.p3"],
    image: null,
  },
  {
    id: "guides",
    icon: BookIcon,
    labelKey: "tour.guides.label",
    titleKey: "tour.guides.title",
    bodyKey: "tour.guides.body",
    pointKeys: ["tour.guides.p1", "tour.guides.p2", "tour.guides.p3"],
    image: null,
  },
];
