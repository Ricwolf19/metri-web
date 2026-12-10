"use client";

import { HeroActions } from "@/components/marketing/HeroActions";
import { HeroField } from "@/components/marketing/HeroField";
import { Container } from "@/components/shared/Container";
import { GUIDE_FLOOR } from "@/lib/docs/categories";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { CALC_IDS } from "@/lib/i18n/routes";

/** "Train. Understand. Thrive." — the middle beat gets the brand colour. A
 * beat is a sentence, so "Vive mejor." stays one. Falls back to the plain
 * string when a locale doesn't come in three beats. */
const Headline = ({ title }: { title: string }) => {
  const beats = title.split(/(?<=\.)\s+/);
  if (beats.length !== 3) return <>{title}</>;
  return (
    <>
      {beats[0]} <span className="text-brand italic">{beats[1]}</span>{" "}
      {beats[2]}
    </>
  );
};

/**
 * Viewport-bound hero (`min-h-[100svh]` + flex centering) so the kicker,
 * headline, CTAs and trust stats all land in the first screen.
 *
 * Entrance is pure-CSS `animate-rise` from globals.css, so the copy is in the
 * server HTML and paints before hydration. `<HeroField />` is the only script
 * here and it is decorative: it fades in behind the copy once it has drawn.
 */
export const Hero = ({ exercises }: { exercises: number }) => {
  const { t } = useI18n();
  const kicker = t("hero.kicker").split("·");
  const stats: { value: string; key: TranslationKey }[] = [
    { value: String(CALC_IDS.length), key: "stats.calculators" },
    { value: String(exercises), key: "stats.exercises" },
    { value: `${GUIDE_FLOOR}+`, key: "stats.guides" },
    { value: "MIT", key: "stats.license" },
  ];

  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink-900">
      <HeroField />
      <div
        aria-hidden
        className="glow-orb pointer-events-none absolute top-[-30%] left-1/2 -z-10 h-[90vh] w-[140vw] max-w-[100rem] -translate-x-1/2 opacity-60"
      />

      <Container className="relative z-10 py-24 text-center sm:py-28">
        <div className="mx-auto max-w-3xl">
          <p className="animate-rise flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[11px] font-medium tracking-[0.18em] text-brand uppercase sm:text-xs">
            {kicker.map((part, i) => (
              <span key={part} className="flex items-center gap-3">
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

          <h1
            className="animate-rise mt-6 text-5xl font-bold tracking-tight text-balance text-ink-50 sm:text-7xl"
            style={{ animationDelay: "60ms" }}
          >
            <Headline title={t("hero.title")} />
          </h1>

          <p
            className="animate-rise mx-auto mt-6 max-w-2xl text-base text-pretty text-ink-300 sm:text-lg"
            style={{ animationDelay: "120ms" }}
          >
            {t("hero.subtitle")}
          </p>

          <div
            className="animate-rise mt-9"
            style={{ animationDelay: "180ms" }}
          >
            <HeroActions />
          </div>

          {/* A grid, not a wrapping row: four chips in a flex row broke
              three-plus-one on tablets and one-per-line on phones. */}
          <dl
            className="animate-rise mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-2.5"
            style={{ animationDelay: "240ms" }}
          >
            {stats.map(({ value, key }) => (
              // `rounded-2xl` is the same pill on one line and still holds
              // a label that wraps at 200 % zoom (it used to be truncated).
              <div
                key={key}
                className="inline-flex min-w-0 items-center justify-center gap-2 rounded-2xl border border-ink-600 bg-ink-800 px-3 py-1.5"
              >
                <dt className="inline-flex shrink-0 items-center gap-2 font-mono text-sm font-semibold text-ink-50">
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
                  />
                  {value}
                </dt>
                <dd className="min-w-0 font-mono text-[11px] leading-tight tracking-wide text-ink-400 uppercase">
                  {t(key)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
};
