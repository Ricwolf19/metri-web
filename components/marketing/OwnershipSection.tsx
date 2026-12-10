"use client";

import Link from "next/link";

import {
  ArrowRightIcon,
  CodeIcon,
  DownloadIcon,
  type IconProps,
  ProfileIcon,
  WifiOffIcon,
} from "@/components/icons";
import { BenefitsPanel } from "@/components/marketing/BenefitsPanel";
import { PlansNote } from "@/components/marketing/PlansNote";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionHeading } from "@/components/shared/Section";
import { buttonVariants } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { routePath } from "@/lib/i18n/routes";
import { mobileAppRepo } from "@/lib/site";

/** The ownership promise, in three lines and what each means. */
const OWN: {
  icon: React.ComponentType<IconProps>;
  key: TranslationKey;
  body: TranslationKey;
}[] = [
  { icon: WifiOffIcon, key: "plans.own1", body: "plans.own1.body" },
  { icon: DownloadIcon, key: "plans.own2", body: "plans.own2.body" },
  { icon: CodeIcon, key: "plans.own3", body: "plans.own3.body" },
];

/**
 * The landing's close: Metri is free to use and yours to keep (offline,
 * exportable, open source), then the three ways to use it as the app's Plan
 * screen states them (`BenefitsPanel`: Premium labelled a work in progress,
 * never a link) and the two ways to start.
 */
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
        <ul className="grid divide-y divide-ink-700 overflow-hidden rounded-card border border-ink-600 bg-ink-850 md:grid-cols-3 md:divide-x md:divide-y-0">
          {OWN.map(({ icon: Icon, key, body }) => (
            <li key={key} className="flex gap-4 p-5 sm:p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-field border border-brand/30 bg-brand/10 text-brand">
                <Icon size={18} />
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-ink-50">{t(key)}</p>
                <p className="mt-1 text-pretty text-ink-300 sm:text-sm">
                  {t(body)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal className="mt-16">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <p className="font-mono text-xs tracking-widest text-ink-400 uppercase">
              {t("plans.eyebrow")}
            </p>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-balance text-ink-50">
              {t("own.plansTitle")}
            </h3>
          </div>
          <p className="max-w-md text-pretty text-ink-300 md:text-right md:text-sm">
            {t("own.plansLead")}
          </p>
        </div>
        <div className="mt-6">
          <BenefitsPanel />
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mt-8 flex flex-col items-center gap-6">
        <PlansNote />
        <div className="flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
          <Link
            href={routePath("download", locale)}
            className={buttonVariants({ variant: "brand", size: "lg" })}
          >
            <DownloadIcon size={18} />
            {t("hero.ctaDownload")}
          </Link>
          <Link
            href={routePath("signUp", locale)}
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            <ProfileIcon size={18} />
            {t("plans.ctaCreate")}
          </Link>
        </div>
        <a
          href={mobileAppRepo}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
        >
          {t("plans.repo")}
          <ArrowRightIcon size={14} />
        </a>
      </Reveal>
    </Section>
  );
};
