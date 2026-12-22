import Link from "next/link";
import type { CSSProperties } from "react";

import {
  ArrowRightIcon,
  CalculatorIcon,
  CompassIcon,
  DownloadIcon,
  DumbbellIcon,
  HeartIcon,
} from "@/components/icons";
import { WHY_TRAIN_SLUG } from "@/components/marketing/evidence";
import { HeroWeekMap } from "@/components/marketing/hero/HeroWeekMap";
import { PHRASES } from "@/components/marketing/hero/phrases";
import { Container } from "@/components/shared/Container";
import { buttonVariants } from "@/components/ui/button";
import { heroFigure, heroWeek } from "@/lib/body/hero-week";
import { GUIDE_FLOOR } from "@/lib/docs/categories";
import { createT, type Locale } from "@/lib/i18n/config";
import type { TranslationKey } from "@/lib/i18n/en";
import { CALC_IDS, routePath } from "@/lib/i18n/routes";

/** "Train with the numbers *in view.*": the starred words take the brand. */
const Phrase = ({ text }: { text: string }) =>
  text.split(/\*([^*]+)\*/).map((part, i) =>
    i % 2 ? (
      <em key={i} className="text-brand">
        {part}
      </em>
    ) : (
      part
    ),
  );

const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/**
 * The landing's first beat. The copy and the ways in are server HTML that
 * rises in with CSS (`animate-rise`), so it paints before hydration; the
 * headline rotates in CSS (`.hero-phrase`, phrase 1 the real `<h1>`). The one
 * script is the sample week's map beside it (`HeroWeekMap`), whose first
 * frame (Sunday, the full week) is rendered here too. Below `xl` the copy
 * comes first and the map follows as you scroll; on a phone the copy fills
 * the first screen and the map rises in as it scrolls into view. From `xl` it fills the
 * first screen above the link strips (a min-height: content wins).
 */
export const Hero = ({
  locale,
  exercises,
}: {
  locale: Locale;
  exercises: number;
}) => {
  const t = createT(locale);
  const kicker = t("hero.kicker").split("·");
  const docs = routePath("docs", locale);
  const stats: { value: string; key: TranslationKey }[] = [
    { value: String(CALC_IDS.length), key: "stats.calculators" },
    { value: String(exercises), key: "stats.exercises" },
    { value: `${GUIDE_FLOOR}+`, key: "stats.guides" },
    { value: "MIT", key: "stats.license" },
  ];
  const links = [
    {
      href: routePath("roadmap", locale),
      key: "hero.ctaRoadmap",
      Icon: CompassIcon,
    },
    {
      href: routePath("tools", locale),
      key: "hero.ctaTools",
      Icon: CalculatorIcon,
    },
    {
      href: routePath("exercises", locale),
      key: "nav.exercises",
      Icon: DumbbellIcon,
    },
  ] as const;

  return (
    // `overflow-clip`, not `hidden`: a scroll container would become the
    // phone map's view timeline (`.hero-map`), and it never scrolls.
    <section data-hero className="relative isolate overflow-clip bg-ink-900">
      <div
        aria-hidden
        className="glow-orb pointer-events-none absolute -top-64 -right-64 -z-10 h-[56rem] w-[56rem] opacity-60"
      />
      {/* From xl the hero fills the first screen but for the header (4rem)
          and the two link strips under it (about 8rem), content centred; a
          min-height, so a short screen lets the content win. */}
      <Container className="grid gap-8 pt-12 pb-16 sm:pt-16 sm:pb-20 md:gap-14 xl:min-h-[calc(100svh-12rem)] xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:content-center xl:items-center xl:gap-10 xl:py-10">
        {/* On a phone the copy fills the first screen (but for the header
            and the top padding), centred a little high (the bottom padding),
            so the map waits under it. */}
        <div className="min-w-0 max-md:flex max-md:min-h-[calc(100svh-7rem)] max-md:flex-col max-md:justify-center max-md:pb-[7svh]">
          <p className="animate-rise flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] font-medium tracking-[0.16em] text-brand uppercase sm:text-xs">
            {kicker.map((part, i) => (
              <span key={part} className="flex items-center gap-2.5">
                {i > 0 && (
                  <span
                    aria-hidden
                    className="h-1 w-1 rounded-full bg-brand/70"
                  />
                )}
                {part.trim()}
              </span>
            ))}
          </p>

          {/* The size follows the column (10cqi: a line holds about 10em), so
              every phrase (`PHRASE_LENGTH`) takes two lines at any width and
              the shared cell leaves no void under the shorter. */}
          <div className="@container mt-4 max-w-xl">
            <div
              className="animate-rise grid text-[clamp(1.625rem,10cqi,3.5rem)] leading-[1.06] font-bold tracking-tight text-balance text-ink-50"
              style={delay(60)}
            >
              {PHRASES.map((key, k) =>
                k === 0 ? (
                  <h1
                    key={key}
                    className="hero-phrase"
                    style={{ "--k": k } as CSSProperties}
                  >
                    <Phrase text={t(key)} />
                  </h1>
                ) : (
                  <p
                    key={key}
                    aria-hidden
                    className="hero-phrase"
                    style={{ "--k": k } as CSSProperties}
                  >
                    <Phrase text={t(key)} />
                  </p>
                ),
              )}
            </div>
          </div>

          <p
            className="animate-rise mt-5 max-w-xl text-base text-pretty text-ink-300 sm:text-lg"
            style={delay(120)}
          >
            {t("hero.lead")}
          </p>

          <div
            className="animate-rise mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap"
            style={delay(180)}
          >
            <Link
              href={`${docs}/${WHY_TRAIN_SLUG}`}
              className={buttonVariants({ variant: "brand", size: "lg" })}
            >
              <HeartIcon size={16} />
              {t("hero.ctaWhy")}
              <ArrowRightIcon size={16} />
            </Link>
            <Link
              href={routePath("download", locale)}
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              <DownloadIcon size={16} />
              {t("hero.ctaDownload")}
            </Link>
          </div>

          <nav
            aria-label={t("hero.links")}
            className="animate-rise mt-4 flex flex-wrap gap-x-5 gap-y-1"
            style={delay(220)}
          >
            {links.map(({ href, key, Icon }) => (
              <Link
                key={key}
                href={href}
                className="inline-flex items-center gap-1.5 rounded-sm py-1.5 text-base text-ink-300 transition-colors hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none lg:text-sm"
              >
                <Icon size={16} className="text-ink-400" />
                {t(key)}
              </Link>
            ))}
          </nav>

          <dl
            aria-label={t("hero.stats")}
            className="animate-rise mt-7 grid grid-cols-2 gap-x-5 gap-y-2 border-t border-ink-600/70 pt-5 sm:flex sm:flex-wrap"
            style={delay(260)}
          >
            {stats.map(({ value, key }) => (
              <div key={key} className="flex min-w-0 items-baseline gap-2">
                <dt className="shrink-0 font-mono text-sm font-semibold text-ink-50">
                  {value}
                </dt>
                <dd className="min-w-0 font-mono text-[11px] leading-tight tracking-wide text-ink-400 uppercase">
                  {t(key)}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* `.hero-map`: rises with the copy from md; on a phone, as it
            scrolls into view (globals.css). */}
        <div className="hero-map min-w-0">
          <HeroWeekMap
            week={heroWeek()}
            figures={{ male: heroFigure("male"), female: heroFigure("female") }}
          />
        </div>
      </Container>
    </section>
  );
};
