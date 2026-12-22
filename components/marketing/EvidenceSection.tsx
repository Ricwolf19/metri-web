"use client";

import Link from "next/link";

import {
  ArrowRightIcon,
  BookIcon,
  CalculatorIcon,
  CheckIcon,
  DumbbellIcon,
  type IconProps,
  MedalIcon,
  XIcon,
} from "@/components/icons";
import { MYTHS, type MythId } from "@/components/marketing/evidence";
import { Reveal } from "@/components/motion/Reveal";
import { GlowCard } from "@/components/shared/GlowCard";
import { Section, SectionHeading } from "@/components/shared/Section";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { routePath } from "@/lib/i18n/routes";

/** One myth: the claim struck through, what the evidence says, and the
 * guide section that says it. */
const MythCard = ({ id, href }: { id: MythId; href: string }) => {
  const { t } = useI18n();
  return (
    <GlowCard className="flex h-full flex-col p-5 sm:p-6">
      <p className="flex items-center gap-2 font-mono text-[11px] tracking-widest text-ink-400 uppercase">
        <XIcon size={14} className="shrink-0" />
        {t("evidence.myth")}
      </p>
      <p className="mt-1.5 text-lg font-semibold text-balance text-ink-300 line-through decoration-ink-500/80">
        {t(`evidence.myth.${id}.claim`)}
      </p>
      <p className="mt-4 flex items-center gap-2 font-mono text-[11px] tracking-widest text-brand uppercase">
        <CheckIcon size={14} className="shrink-0" />
        {t("evidence.fact")}
      </p>
      <p className="mt-1.5 text-pretty text-ink-100 sm:text-sm">
        {t(`evidence.myth.${id}.fact`)}
      </p>
      <Link
        href={href}
        className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-accent hover:underline"
      >
        {t("evidence.read")}
        <ArrowRightIcon size={16} />
      </Link>
    </GlowCard>
  );
};

type WayIn = {
  route: "tools" | "docs" | "exercises" | "quiz";
  icon: React.ComponentType<IconProps>;
  label: TranslationKey;
  description: TranslationKey;
};

/** The pages that hold the detail, a line each (the nav's own words). */
const WAYS_IN: WayIn[] = [
  {
    route: "tools",
    icon: CalculatorIcon,
    label: "nav.allTools",
    description: "hero.menu.tools.desc",
  },
  {
    route: "docs",
    icon: BookIcon,
    label: "nav.allDocs",
    description: "hero.menu.docs.desc",
  },
  {
    route: "exercises",
    icon: DumbbellIcon,
    label: "nav.exercises",
    description: "nav.exercises.desc",
  },
  {
    route: "quiz",
    icon: MedalIcon,
    label: "quiz.title",
    description: "quiz.intro.getTitle",
  },
];

/** The web half and why to trust it, in one beat: three myths against what
 * the guides' sources say, each linking the section that answers it, then
 * the pages that hold the rest. */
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
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {MYTHS.map(({ id, anchor }, i) => (
          <Reveal key={id} delay={0.05 * i}>
            <MythCard
              id={id}
              href={`${docs}/${anchor.slug}#${anchor.id[locale]}`}
            />
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-4">
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {WAYS_IN.map(({ route, icon: Icon, label, description }) => (
            <li key={route} className="flex">
              <Link
                href={routePath(route, locale)}
                className="group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] content-start items-center gap-x-3 rounded-card border border-ink-600/70 bg-ink-900/60 p-4 transition-colors hover:border-ink-500/50 hover:bg-ink-850 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5"
              >
                <span className="col-start-1 row-start-1 flex size-8 items-center justify-center rounded-field border border-brand/20 bg-brand/10 text-brand">
                  <Icon size={16} />
                </span>
                <ArrowRightIcon
                  size={16}
                  className="col-start-3 row-start-1 text-ink-500 transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-ink-100 motion-reduce:group-hover:translate-x-0 sm:col-start-2"
                />
                <span className="col-start-2 row-start-1 leading-snug font-semibold [overflow-wrap:anywhere] text-ink-50 sm:col-span-2 sm:col-start-1 sm:row-start-2 sm:mt-4">
                  {t(label)}
                </span>
                <span className="col-span-2 col-start-2 row-start-2 mt-1 text-base leading-normal [overflow-wrap:anywhere] text-ink-300 sm:col-span-2 sm:col-start-1 sm:row-start-3 sm:line-clamp-2 sm:min-h-[2lh] sm:text-sm">
                  {t(description)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
};
