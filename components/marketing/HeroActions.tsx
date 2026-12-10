"use client";

import Link from "next/link";
import type { ComponentType } from "react";

import {
  ArrowRightIcon,
  BookIcon,
  BookmarkIcon,
  CalculatorIcon,
  ChevronDownIcon,
  CompassIcon,
  DownloadIcon,
  DropletsIcon,
  DumbbellIcon,
  HeartIcon,
  type IconProps,
  InfoIcon,
  MedalIcon,
  SmartphoneIcon,
} from "@/components/icons";
import { WHY_TRAIN_SLUG } from "@/components/marketing/evidence";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { routePath } from "@/lib/i18n/routes";
import { cn } from "@/lib/utils";

type HeroLink = {
  href: string;
  label: TranslationKey;
  description: TranslationKey;
  icon: ComponentType<IconProps>;
};

/** A button that goes straight to its page and, through its chevron, opens
 * the pages beside it. The link works before hydration; the menu after. */
const SplitButton = ({
  href,
  label,
  icon: Icon,
  links,
}: {
  href: string;
  label: TranslationKey;
  icon: ComponentType<IconProps>;
  links: HeroLink[];
}) => {
  const { t } = useI18n();
  const name = t(label);
  return (
    <div className="flex h-12 w-full overflow-hidden rounded-field border border-ink-600 bg-ink-800 transition-colors hover:border-ink-500/60">
      <Link
        href={href}
        className="flex min-w-0 flex-1 items-center justify-center gap-2 px-4 text-sm font-semibold text-ink-50 transition-colors hover:bg-ink-700 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none focus-visible:ring-inset"
      >
        <Icon size={18} className="shrink-0 text-brand" />
        <span className="truncate">{name}</span>
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("hero.more", { label: name })}
          className="group flex w-11 shrink-0 items-center justify-center border-l border-ink-600 text-ink-300 transition-colors hover:bg-ink-700 hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none focus-visible:ring-inset data-[state=open]:bg-ink-700 data-[state=open]:text-ink-50"
        >
          <ChevronDownIcon
            size={18}
            className="transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-72 max-w-[calc(100vw-2rem)]">
          {links.map(
            ({ href: to, label: key, description, icon: ItemIcon }) => (
              <DropdownMenuItem key={key} asChild>
                <Link href={to} className="items-start py-2.5">
                  <ItemIcon size={17} className="mt-0.5 shrink-0 text-brand" />
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink-50">
                      {t(key)}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-400">
                      {t(description)}
                    </span>
                  </span>
                </Link>
              </DropdownMenuItem>
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

/**
 * The hero's ways in: the guide on why training matters leads on its own
 * row, then three equal buttons (the app, the roadmap, the tools), each a
 * link with a chevron that lists the pages beside it.
 */
export const HeroActions = () => {
  const { t, locale } = useI18n();
  const docs = routePath("docs", locale);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <Link
        href={`${docs}/${WHY_TRAIN_SLUG}`}
        className={cn(
          buttonVariants({ variant: "brand", size: "lg" }),
          "w-full max-w-sm transition-transform hover:scale-[1.02] motion-reduce:hover:scale-100 md:w-auto md:min-w-80",
        )}
      >
        <HeartIcon size={18} />
        {t("hero.ctaWhy")}
        <ArrowRightIcon size={18} />
      </Link>

      <div className="mx-auto mt-3 grid max-w-sm gap-3 md:max-w-none md:grid-cols-3">
        <SplitButton
          href={routePath("download", locale)}
          label="hero.ctaDownload"
          icon={DownloadIcon}
          links={[
            {
              href: routePath("download", locale),
              label: "nav.download",
              description: "nav.download.desc",
              icon: DownloadIcon,
            },
            {
              href: `${routePath("home", locale)}#app`,
              label: "hero.menu.tour",
              description: "hero.menu.tour.desc",
              icon: SmartphoneIcon,
            },
            {
              href: `${docs}/app-guide`,
              label: "hero.menu.appGuide",
              description: "hero.menu.appGuide.desc",
              icon: BookmarkIcon,
            },
          ]}
        />
        <SplitButton
          href={routePath("roadmap", locale)}
          label="hero.ctaRoadmap"
          icon={CompassIcon}
          links={[
            {
              href: routePath("roadmap", locale),
              label: "nav.roadmap",
              description: "nav.roadmap.desc",
              icon: CompassIcon,
            },
            {
              href: routePath("quiz", locale),
              label: "quiz.title",
              description: "nav.quiz.desc",
              icon: MedalIcon,
            },
          ]}
        />
        <SplitButton
          href={routePath("tools", locale)}
          label="hero.ctaTools"
          icon={CalculatorIcon}
          links={[
            {
              href: routePath("tools", locale),
              label: "nav.allTools",
              description: "hero.menu.tools.desc",
              icon: CalculatorIcon,
            },
            {
              href: routePath("units", locale),
              label: "tools.units.title",
              description: "hero.menu.units.desc",
              icon: DropletsIcon,
            },
            {
              href: routePath("exercises", locale),
              label: "nav.exercises",
              description: "nav.exercises.desc",
              icon: DumbbellIcon,
            },
            {
              href: docs,
              label: "nav.allDocs",
              description: "hero.menu.docs.desc",
              icon: BookIcon,
            },
            {
              href: `${docs}/glossary`,
              label: "nav.glossary",
              description: "nav.glossary.desc",
              icon: InfoIcon,
            },
          ]}
        />
      </div>
    </div>
  );
};
