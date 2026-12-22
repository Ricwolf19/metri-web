"use client";

import { LiveCalculator } from "@/components/marketing/LiveCalculator";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionHeading } from "@/components/shared/Section";
import { useI18n } from "@/lib/i18n";

/** The landing's first beat after the link strips: try it now, with the
 * most used calculators live right here (`LiveCalculator`). */
export const StartHere = () => {
  const { t } = useI18n();
  return (
    <Section id="start" className="border-t border-ink-600/40">
      <SectionHeading
        eyebrow={t("start.eyebrow")}
        title={t("start.title")}
        highlight={t("start.highlight")}
        subtitle={t("start.subtitle")}
      />
      <Reveal className="mt-10">
        <LiveCalculator />
      </Reveal>
    </Section>
  );
};
