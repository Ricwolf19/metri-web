"use client";

import Link from "next/link";

import {
  ArrowRightIcon,
  CodeIcon,
  DownloadIcon,
  HeartIcon,
  type IconProps,
  WifiOffIcon,
} from "@/components/icons";
import { WHY_TRAIN_SLUG } from "@/components/marketing/evidence";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionHeading } from "@/components/shared/Section";
import { buttonVariants } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { routePath } from "@/lib/i18n/routes";
import { mobileAppRepo } from "@/lib/site";

/** The ownership promise, in three lines. */
const OWN: { icon: React.ComponentType<IconProps>; key: TranslationKey }[] = [
  { icon: WifiOffIcon, key: "plans.own1" },
  { icon: DownloadIcon, key: "plans.own2" },
  { icon: CodeIcon, key: "plans.own3" },
];

/** The landing's close: Metri is free to use and yours to keep (offline,
 * exportable, open source), then the two ways to start. The plans live on
 * the About page, a quiet link away: the landing sells health, not a tier. */
export const OwnershipSection = () => {
  const { t, locale } = useI18n();

  return (
    <Section id="free">
      <SectionHeading
        eyebrow={t("own.eyebrow")}
        title={t("own.title")}
        highlight={t("own.highlight")}
        subtitle={t("own.subtitle")}
      />

      <Reveal className="mt-12">
        <ul className="grid gap-3 sm:grid-cols-3">
          {OWN.map(({ icon: Icon, key }) => (
            <li
              key={key}
              className="flex items-center gap-3 rounded-field border border-ink-600/70 bg-ink-850 px-4 py-3 text-sm font-medium text-ink-100"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand">
                <Icon size={17} />
              </span>
              {t(key)}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal delay={0.1} className="mt-10 flex flex-col items-center gap-5">
        <div className="flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
          <Link
            href={`${routePath("docs", locale)}/${WHY_TRAIN_SLUG}`}
            className={buttonVariants({ variant: "brand", size: "lg" })}
          >
            <HeartIcon size={18} />
            {t("hero.ctaWhy")}
          </Link>
          <Link
            href={routePath("download", locale)}
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            <DownloadIcon size={18} />
            {t("hero.ctaDownload")}
          </Link>
        </div>
        <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-ink-400">
          <Link
            href={`${routePath("about", locale)}#plans`}
            className="inline-flex items-center gap-1.5 font-semibold text-ink-200 hover:text-accent hover:underline"
          >
            {t("own.plans")}
            <ArrowRightIcon size={14} />
          </Link>
          <a
            href={mobileAppRepo}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 font-semibold text-accent hover:underline"
          >
            {t("plans.repo")}
            <ArrowRightIcon size={14} />
          </a>
        </p>
      </Reveal>
    </Section>
  );
};
