import { LockIcon, ProfileIcon } from "@/components/icons";
import {
  IntroFacts,
  IntroLabel,
  IntroLayout,
  IntroPreview,
  IntroStart,
  IntroSteps,
  IntroTile,
} from "@/components/shared/FlowIntro";
import { createT, type Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import { DIAGNOSTIC_MINUTES, QUESTIONS } from "@/lib/roadmap/diagnostic";
import { BLOCK_WEEKS, PHASES } from "@/lib/roadmap/recommend";
import { STAGE_OUTLINE, STAGES } from "@/lib/roadmap/steps";

/** The roadmap in numbers, under the page's lead. */
export const RoadmapFacts = ({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) => {
  const t = createT(locale);
  return (
    <IntroFacts
      className={className}
      facts={[
        { value: String(QUESTIONS.length), label: t("intro.fact.questions") },
        {
          value: String(DIAGNOSTIC_MINUTES),
          about: t("intro.about"),
          label: t("intro.fact.minutes"),
        },
        { value: String(STAGES.length), label: t("roadmap.fact.stages") },
        { value: null, label: t("roadmap.fact.plan") },
      ]}
    />
  );
};

/**
 * The roadmap before the diagnostic: Start and where the result is kept, how
 * it goes, and the plan it ends in (the phases with their blocks, the pace,
 * the four stages with the steps every plan has). Static, so it is the page's
 * HTML and the roadmap's loading state.
 */
export const RoadmapIntro = ({ locale }: { locale: Locale }) => {
  const t = createT(locale);
  return (
    <IntroLayout
      main={
        <>
          <IntroStart
            label={t("roadmap.intro.start")}
            link={{
              href: routePath("quiz", locale),
              label: t("roadmap.intro.quizLink"),
            }}
            keptTitle={t("intro.kept")}
            kept={[
              { icon: LockIcon, text: t("roadmap.intro.keptGuest") },
              { icon: ProfileIcon, text: t("roadmap.intro.keptAccount") },
            ]}
          />
          <IntroSteps
            title={t("intro.how")}
            steps={[
              {
                title: t("intro.answer", { n: QUESTIONS.length }),
                body: t("roadmap.intro.step1"),
              },
              {
                title: t("roadmap.intro.step2.title"),
                body: t("roadmap.intro.step2"),
              },
              {
                title: t("roadmap.intro.step3.title"),
                body: t("roadmap.intro.step3"),
              },
            ]}
          />
        </>
      }
      aside={
        <IntroPreview
          kicker={t("intro.get")}
          title={t("roadmap.intro.getTitle")}
        >
          <IntroLabel as="h3">
            {t("roadmap.intro.phases", { n: PHASES.length })}
          </IntroLabel>
          {/* Four across only where "Recomposition" fits a quarter. */}
          <ul className="mt-2.5 grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-2">
            {PHASES.map((phase) => (
              <IntroTile key={phase}>
                <span className="block text-sm font-semibold [overflow-wrap:anywhere] hyphens-auto text-ink-50">
                  {t(`roadmap.phase.${phase}`)}
                </span>
                <span className="mt-0.5 block font-mono text-[11px] text-ink-400">
                  {t("roadmap.intro.block", { weeks: BLOCK_WEEKS[phase] })}
                </span>
              </IntroTile>
            ))}
          </ul>
          <p className="mt-3 flex gap-3 rounded-field border border-ink-700 bg-ink-850 px-3 py-2.5">
            <span className="shrink-0 pt-0.5 font-mono text-[11px] tracking-wide text-ink-400 uppercase sm:pt-px">
              {t("roadmap.stat.pace")}
            </span>
            <span className="min-w-0 text-base text-ink-200 sm:text-sm">
              {t("roadmap.intro.pace")}
            </span>
          </p>

          <IntroLabel as="h3" className="mt-6">
            {t("roadmap.intro.steps")}
          </IntroLabel>
          <ol className="mt-3 space-y-4">
            {STAGE_OUTLINE.map(({ stage, always, more }, i) => (
              <li key={stage}>
                <p className="flex items-baseline gap-2 text-sm font-semibold text-ink-100">
                  {/* The list already numbers it for assistive tech. */}
                  <span aria-hidden className="font-mono text-xs text-ink-500">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">{t(`roadmap.stage.${stage}`)}</span>
                </p>
                <ul className="relative mt-2 space-y-1.5 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[4px] before:w-0.5 before:bg-ink-700">
                  {always.map((id) => (
                    <li
                      key={id}
                      className="relative text-base text-ink-300 sm:text-sm"
                    >
                      <span
                        aria-hidden
                        className="absolute top-[0.45em] -left-6 size-2.5 rounded-full border-2 border-ink-600 bg-ink-800"
                      />
                      {t(`roadmap.step.${id}`)}
                    </li>
                  ))}
                  {more ? (
                    <li className="relative text-base text-ink-400 sm:text-sm">
                      <span
                        aria-hidden
                        className="absolute top-[0.45em] -left-6 size-2.5 rounded-full border-2 border-dashed border-ink-600 bg-ink-800"
                      />
                      {t("roadmap.intro.more")}
                    </li>
                  ) : null}
                </ul>
              </li>
            ))}
          </ol>
        </IntroPreview>
      }
    />
  );
};
