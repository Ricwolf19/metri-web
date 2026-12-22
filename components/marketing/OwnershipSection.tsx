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

/** The ownership promise, a line each. */
const OWN: { icon: React.ComponentType<IconProps>; key: TranslationKey }[] = [
  { icon: WifiOffIcon, key: "plans.own1" },
  { icon: DownloadIcon, key: "plans.own2" },
  { icon: CodeIcon, key: "plans.own3" },
];

/**
 * The landing's close: Metri is free to use and yours to keep (offline,
 * exportable, open source), the three ways to use it as the app's Plan
 * screen states them (`BenefitsPanel`, brief: Premium labelled a work in
 * progress, never a link; the full comparison is the About page's `#plans`)
 * and the two ways to start.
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

      <Reveal className="mt-10">
        <ul className="mx-auto flex w-fit max-w-3xl flex-col gap-x-6 gap-y-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
          {OWN.map(({ icon: Icon, key }) => (
            <li
              key={key}
              className="flex items-center gap-2.5 font-semibold text-ink-100"
            >
              <Icon size={18} className="shrink-0 text-brand" />
              {t(key)}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal className="mt-8">
        <BenefitsPanel brief />
        <p className="mt-4 text-center">
          <Link
            href={`${routePath("about", locale)}#plans`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            {t("own.compare")}
            <ArrowRightIcon size={14} />
          </Link>
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mt-8 flex flex-col items-center gap-6">
        <PlansNote short />
        <div className="flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
          <Link
            href={routePath("download", locale)}
            className={buttonVariants({ variant: "brand", size: "lg" })}
          >
            <DownloadIcon size={16} />
            {t("hero.ctaDownload")}
          </Link>
          <Link
            href={routePath("signUp", locale)}
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            <ProfileIcon size={16} />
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
