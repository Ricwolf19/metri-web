"use client";

import Link from "next/link";

import { ArrowRightIcon, CheckIcon, XIcon } from "@/components/icons";
import { MYTHS, type MythId } from "@/components/marketing/evidence";
import { HabitCheck } from "@/components/marketing/HabitCheck";
import { Reveal } from "@/components/motion/Reveal";
import { GlowCard } from "@/components/shared/GlowCard";
import { Section, SectionHeading } from "@/components/shared/Section";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";

/** One myth: the claim struck through, what the evidence says, and the
 * guide section that says it. */
const MythCard = ({ id, href }: { id: MythId; href: string }) => {
  const { t } = useI18n();
  return (
    <GlowCard className="flex h-full flex-col p-6">
      <p className="flex items-center gap-2 font-mono text-[11px] tracking-widest text-ink-400 uppercase">
        <XIcon size={14} className="shrink-0" />
        {t("evidence.myth")}
      </p>
      <p className="mt-2 text-lg font-semibold text-balance text-ink-300 line-through decoration-ink-500/80">
        {t(`evidence.myth.${id}.claim`)}
      </p>
      <div aria-hidden className="my-4 h-px bg-ink-700" />
      <p className="flex items-center gap-2 font-mono text-[11px] tracking-widest text-brand uppercase">
        <CheckIcon size={14} className="shrink-0" />
        {t("evidence.fact")}
      </p>
      <p className="mt-2 text-pretty text-ink-100 sm:text-sm">
        {t(`evidence.myth.${id}.fact`)}
      </p>
      <Link
        href={href}
        className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-accent hover:underline"
      >
        {t("evidence.read")}
        <ArrowRightIcon size={16} />
      </Link>
    </GlowCard>
  );
};

/** The landing's evidence beat: common myths against what the guides'
 * sources say, then the habit check (`HabitCheck`). */
export const EvidenceSection = () => {
  const { t, locale } = useI18n();
  const docs = routePath("docs", locale);
  return (
    <Section id="evidence" className="border-t border-ink-600/40">
      <SectionHeading
        eyebrow={t("evidence.eyebrow")}
        title={t("evidence.title")}
        highlight={t("evidence.highlight")}
        subtitle={t("evidence.subtitle")}
      />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MYTHS.map(({ id, anchor }, i) => (
          <Reveal key={id} delay={0.05 * (i % 3)}>
            <MythCard
              id={id}
              href={`${docs}/${anchor.slug}#${anchor.id[locale]}`}
            />
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-6">
        <HabitCheck />
      </Reveal>
    </Section>
  );
};
