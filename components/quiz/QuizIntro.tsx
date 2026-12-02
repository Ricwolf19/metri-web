import { InfoIcon, LockIcon, ProfileIcon } from "@/components/icons";
import { AREA_ICON } from "@/components/quiz/area-icons";
import {
  IntroFacts,
  IntroLabel,
  IntroLayout,
  IntroPerk,
  IntroPreview,
  IntroStart,
  IntroSteps,
  IntroTile,
} from "@/components/shared/FlowIntro";
import { createT, type Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import {
  AREA_KEY,
  LEVEL_KEY,
  QUIZ_AREAS,
  QUIZ_MAX_LEVEL,
  toQuizLevel,
} from "@/lib/quiz/areas";
import {
  QUESTIONS_PER_CELL,
  QUIZ_LENGTH,
  QUIZ_MINUTES,
} from "@/lib/quiz/engine";
import { cn } from "@/lib/utils";

const PER_AREA = QUIZ_MAX_LEVEL * QUESTIONS_PER_CELL;
const LEVELS = Array.from({ length: QUIZ_MAX_LEVEL }, (_, i) =>
  toQuizLevel(i + 1),
);

/** A level as the result draws it: four bars, the first `level` lit. */
const LevelBars = ({ level }: { level: number }) => (
  <span aria-hidden className="grid grid-cols-4 gap-0.5">
    {LEVELS.map((step) => (
      <span
        key={step}
        className={cn(
          "h-1 rounded-full",
          step <= level ? "bg-brand" : "bg-ink-700",
        )}
      />
    ))}
  </span>
);

/** The knowledge check in numbers, under the page's lead. */
export const QuizFacts = ({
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
        { value: String(QUIZ_LENGTH), label: t("intro.fact.questions") },
        { value: String(QUIZ_AREAS.length), label: t("quiz.fact.areas") },
        {
          value: String(QUIZ_MINUTES),
          about: t("intro.about"),
          label: t("intro.fact.minutes"),
        },
        { value: null, label: t("quiz.fact.explained") },
      ]}
    />
  );
};

/**
 * The knowledge check before it starts: Start and where the result is kept,
 * how an attempt goes, and the map it ends in (the areas, the levels, the
 * review). Static, so it is the page's HTML and the quiz's loading state.
 */
export const QuizIntro = ({ locale }: { locale: Locale }) => {
  const t = createT(locale);
  return (
    <IntroLayout
      main={
        <>
          <IntroStart
            label={t("quiz.start")}
            link={{
              href: routePath("roadmap", locale),
              label: t("quiz.intro.roadmapLink"),
            }}
            keptTitle={t("intro.kept")}
            kept={[
              { icon: LockIcon, text: t("quiz.intro.keptBrowser") },
              { icon: ProfileIcon, text: t("quiz.intro.keptAccount") },
            ]}
          />
          <IntroSteps
            title={t("intro.how")}
            steps={[
              {
                title: t("intro.answer", { n: QUIZ_LENGTH }),
                body: t("quiz.intro.step1", {
                  perArea: PER_AREA,
                  perLevel: QUESTIONS_PER_CELL,
                }),
              },
              {
                title: t("quiz.intro.step2.title"),
                body: t("quiz.intro.step2"),
              },
              {
                title: t("quiz.intro.step3.title"),
                body: t("quiz.intro.step3"),
              },
            ]}
          />
        </>
      }
      aside={
        <>
          <IntroPreview
            kicker={t("intro.get")}
            title={t("quiz.intro.getTitle")}
            body={t("quiz.intro.getBody", { n: QUIZ_AREAS.length })}
          >
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {QUIZ_AREAS.map((area) => {
                const Icon = AREA_ICON[area];
                return (
                  <IntroTile key={area} className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                      <Icon size={18} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold [overflow-wrap:anywhere] text-ink-50">
                        {t(AREA_KEY[area])}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] tracking-wide text-ink-400 uppercase">
                        {t("quiz.intro.perArea", { n: PER_AREA })}
                      </span>
                    </span>
                  </IntroTile>
                );
              })}
            </ul>

            <IntroLabel as="h3" className="mt-6">
              {t("quiz.intro.levels", { n: QUIZ_MAX_LEVEL })}
            </IntroLabel>
            <ol className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {LEVELS.map((level) => (
                <IntroTile key={level}>
                  <LevelBars level={level} />
                  <span className="mt-2 block text-sm font-medium [overflow-wrap:anywhere] text-ink-100">
                    {t(LEVEL_KEY[level])}
                  </span>
                </IntroTile>
              ))}
            </ol>

            <ul className="mt-6 space-y-2.5 border-t border-ink-700 pt-5">
              <IntroPerk>{t("quiz.intro.getMisses")}</IntroPerk>
              <IntroPerk>{t("quiz.intro.getGuides")}</IntroPerk>
            </ul>
          </IntroPreview>
          <p className="flex gap-3 rounded-field border border-brand/25 bg-brand/5 px-4 py-3 text-base leading-relaxed text-ink-200 sm:text-sm">
            <InfoIcon
              size={16}
              aria-hidden
              className="mt-1 shrink-0 text-brand sm:mt-0.5"
            />
            <span className="min-w-0">{t("quiz.honest")}</span>
          </p>
        </>
      }
    />
  );
};
