"use client";

import Link from "next/link";

import { ArrowRightIcon, CloudSyncIcon } from "@/components/icons";
import { BenefitsPanel } from "@/components/marketing/BenefitsPanel";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionHeading } from "@/components/shared/Section";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";

/** Local / Free account / Premium, with the honest footnote: Premium is cloud
 * sync, it is a work in progress with nothing to request yet (so beside the
 * free account's button it gets a label, not a link), and nothing costs money.
 * On the About page (`#plans`), not the landing: the landing leads with what
 * Metri gives, and closes on the ownership promise (`OwnershipSection`). */
export const PlansSection = () => {
  const { t, locale } = useI18n();

  return (
    <Section id="plans" className="border-t border-ink-600/40">
      <SectionHeading
        eyebrow={t("plans.eyebrow")}
        title={t("plans.title")}
        highlight={t("plans.highlight")}
        subtitle={t("plans.subtitle")}
      />

      <Reveal className="mt-12">
        <BenefitsPanel />
      </Reveal>

      <Reveal delay={0.1} className="mt-8 flex flex-col items-center gap-5">
        <p className="max-w-2xl text-center text-sm text-pretty text-ink-400">
          {t("plans.note")}{" "}
          <Link
            href={routePath("terms", locale)}
            className="text-ink-200 underline underline-offset-4 hover:text-accent"
          >
            {t("plans.noteLink")}
          </Link>
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href={routePath("signUp", locale)}
            className={buttonVariants({ size: "lg" })}
          >
            {t("plans.ctaCreate")}
            <ArrowRightIcon size={18} />
          </Link>
          <Badge variant="outline" className="px-4 py-2 text-sm">
            <CloudSyncIcon size={16} className="shrink-0 text-ink-400" />
            {t("plans.premiumWip")}
          </Badge>
        </div>
      </Reveal>
    </Section>
  );
};
