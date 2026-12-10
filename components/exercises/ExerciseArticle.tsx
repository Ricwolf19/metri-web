import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArrowRightIcon,
  BookIcon,
  CalculatorIcon,
  ChevronRightIcon,
  DownloadIcon,
} from "@/components/icons";
import { Container } from "@/components/shared/Container";
import { ShareButton } from "@/components/shared/ShareButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { linkChipClass } from "@/components/ui/chip";
import { CALC_CONTENT } from "@/lib/calculators/content";
import { getDoc } from "@/lib/docs";
import { createT, type Locale, type TFunction } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import { EXERCISE_CONTENT } from "@/lib/training/exercise-content";
import {
  EQUIPMENT_KEY,
  EXERCISE_CATEGORY_KEY,
  exerciseLinks,
  exerciseName,
  exercisePath,
  exerciseSectionId,
  getExercise,
  relatedExercises,
  REST_TIER_KEY,
  restSeconds,
  restText,
} from "@/lib/training/library";
import { muscleHeadKey, type MuscleHead } from "@/lib/training/muscles";
import { absoluteUrl } from "@/lib/utils";

/** A cue's one markup, `**bold**`, as the app draws it: the lead in ink-50. */
const Cue = ({ text }: { text: string }) =>
  text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-ink-50">
        {part}
      </strong>
    ) : (
      part
    ),
  );

const plain = (text: string) => text.replaceAll("**", "");

const CueList = ({
  title,
  items,
  ordered = false,
}: {
  title: string;
  items: string[] | undefined;
  ordered?: boolean;
}) => {
  if (!items?.length) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <section className="mt-8">
      <h3 className="font-mono text-xs font-medium tracking-[0.14em] text-ink-400 uppercase">
        {title}
      </h3>
      <List className="mt-3 space-y-3">
        {items.map((item, i) => (
          <li key={item} className="flex gap-3">
            <span
              aria-hidden
              className="w-5 shrink-0 pt-px text-right font-mono text-sm text-ink-500"
            >
              {ordered ? i + 1 : "•"}
            </span>
            <p className="min-w-0 flex-1 text-base longform text-ink-200">
              <Cue text={item} />
            </p>
          </li>
        ))}
      </List>
    </section>
  );
};

const MuscleChips = ({
  heads,
  t,
  strong = false,
}: {
  heads: MuscleHead[];
  t: TFunction;
  strong?: boolean;
}) => (
  <ul className="mt-2 flex flex-wrap gap-1.5">
    {heads.map((head) => (
      <li
        key={head}
        className={
          strong
            ? "rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-sm text-ink-50"
            : "rounded-full border border-ink-600 bg-ink-850 px-2.5 py-0.5 text-sm text-ink-200"
        }
      >
        {t(muscleHeadKey(head))}
      </li>
    ))}
  </ul>
);

/**
 * One exercise of the library: what it trains and with what, the rest the app
 * starts it on and why, its technique cues (setup, execution, common mistakes,
 * notes) when the app has them, then the exercises that train the same
 * muscles and the guides and calculators to read next.
 */
export const ExerciseArticle = ({
  id,
  locale,
}: {
  id: string;
  locale: Locale;
}) => {
  const exercise = getExercise(id);
  if (!exercise) notFound();

  const t = createT(locale);
  const name = exerciseName(id, locale);
  const cues = EXERCISE_CONTENT[id]?.[locale];
  const rest = restSeconds(id);
  const indexPath = routePath("exercises", locale);
  const category = t(EXERCISE_CATEGORY_KEY[exercise.category]);
  const equipment = t(EQUIPMENT_KEY[exercise.equipment]);
  const related = relatedExercises(exercise);
  const links = exerciseLinks(exercise);
  const guides = links.docs.flatMap((slug) => {
    const doc = getDoc(locale, slug);
    return doc ? [{ slug, title: doc.meta.title }] : [];
  });

  const jsonLd = [
    ...(cues
      ? [
          {
            "@context": "https://schema.org",
            "@type": "HowTo",
            name,
            description: plain(cues.summary),
            inLanguage: locale,
            url: absoluteUrl(exercisePath(id, locale)),
            ...(exercise.equipment === "bodyweight"
              ? {}
              : { tool: [{ "@type": "HowToTool", name: equipment }] }),
            step: cues.execution.map((text, i) => ({
              "@type": "HowToStep",
              position: i + 1,
              text: plain(text),
            })),
          },
        ]
      : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Metri", url: routePath("home", locale) },
        { name: t("exercises.title"), url: indexPath },
        { name, url: exercisePath(id, locale) },
      ].map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        item: absoluteUrl(item.url),
      })),
    },
  ];

  return (
    <Container className="py-12">
      <JsonLd data={jsonLd} />
      <article className="mx-auto max-w-3xl">
        <nav aria-label={t("common.breadcrumb")}>
          <ol className="flex items-center gap-1.5 text-sm text-ink-400">
            <li>
              <Link href={indexPath} className="hover:text-ink-200">
                {t("exercises.title")}
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRightIcon size={14} />
            </li>
            <li>
              <Link
                href={`${indexPath}#${exerciseSectionId(exercise.category)}`}
                className="text-ink-300 hover:text-ink-200"
              >
                {category}
              </Link>
            </li>
          </ol>
        </nav>

        <div className="mt-4 flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-balance text-ink-50 sm:text-4xl">
            {name}
          </h1>
          <ShareButton variant="icon" title={name} className="mt-1" />
        </div>
        {cues && (
          <p className="mt-4 max-w-measure text-base longform text-ink-300 sm:text-lg">
            <Cue text={cues.summary} />
          </p>
        )}

        <div className="mt-8 rounded-card border border-ink-600 bg-ink-800 p-5 sm:p-6">
          <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-xs tracking-wide text-ink-400 uppercase">
                {t("exercises.primary")}
              </dt>
              <dd>
                <MuscleChips heads={exercise.primaryMuscles} t={t} strong />
              </dd>
            </div>
            {exercise.secondaryMuscles.length > 0 && (
              <div>
                <dt className="font-mono text-xs tracking-wide text-ink-400 uppercase">
                  {t("exercises.secondary")}
                </dt>
                <dd>
                  <MuscleChips heads={exercise.secondaryMuscles} t={t} />
                </dd>
              </div>
            )}
            <div>
              <dt className="font-mono text-xs tracking-wide text-ink-400 uppercase">
                {t("exercises.equipment")}
              </dt>
              <dd className="mt-2 text-base text-ink-50">
                {equipment}
                {exercise.unilateral && (
                  <span className="mt-1 block text-sm text-ink-300">
                    {t("exercises.unilateral")}. {t("exercises.unilateralHint")}
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs tracking-wide text-ink-400 uppercase">
                {t("exercises.rest")}
              </dt>
              <dd className="mt-2">
                <span className="font-mono text-2xl font-semibold text-ink-50">
                  {restText(rest)}
                </span>{" "}
                <span className="font-mono text-sm text-ink-400">min</span>
                <span className="mt-1 block text-sm text-ink-300">
                  {t(REST_TIER_KEY[rest])}
                </span>
              </dd>
            </div>
          </dl>
          {/* Outside the <dl>, which may only hold dt/dd groups. */}
          <p className="mt-6 text-sm leading-relaxed text-ink-400">
            {t("exercises.restWhy")}
          </p>
        </div>

        <div className="max-w-measure">
          {cues ? (
            <section className="mt-12">
              <h2 className="text-2xl font-bold tracking-tight text-ink-50">
                {t("exercises.technique")}
              </h2>
              <CueList title={t("exercises.setup")} items={cues.setup} />
              <CueList
                title={t("exercises.execution")}
                items={cues.execution}
                ordered
              />
              <CueList title={t("exercises.mistakes")} items={cues.mistakes} />
              <CueList title={t("exercises.notes")} items={cues.notes} />
            </section>
          ) : (
            <p className="mt-10 text-base longform text-ink-300">
              {t("exercises.noCues")}
            </p>
          )}
        </div>

        <section className="mt-12">
          <h2 className="text-xl font-bold text-ink-50">
            {t("exercises.related")}
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((other) => (
              <li key={other.id}>
                <Link
                  href={exercisePath(other.id, locale)}
                  className="group flex h-full items-center gap-3 rounded-xl border border-ink-600 bg-ink-800 p-4 transition-colors hover:border-ink-500/50"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-ink-50">
                      {exerciseName(other.id, locale)}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-ink-400">
                      {other.primaryMuscles
                        .map((m) => t(muscleHeadKey(m)))
                        .join(" · ")}
                    </span>
                  </span>
                  <ArrowRightIcon
                    size={16}
                    className="shrink-0 text-ink-500 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-200"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-bold text-ink-50">
            {t("exercises.readNext")}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {guides.map((guide) => (
              <li key={guide.slug} className="max-w-full">
                <Link
                  href={`${routePath("docs", locale)}/${guide.slug}`}
                  className={linkChipClass}
                >
                  <BookIcon size={13} className="shrink-0 text-ink-400" />
                  <span className="truncate">{guide.title}</span>
                </Link>
              </li>
            ))}
            {links.calcs.map((calc) => (
              <li key={calc} className="max-w-full">
                <Link href={routePath(calc, locale)} className={linkChipClass}>
                  <CalculatorIcon size={13} className="shrink-0 text-ink-400" />
                  <span className="truncate">
                    {CALC_CONTENT[calc][locale].h1}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-12 flex flex-col items-start gap-4 rounded-card border border-ink-600 bg-ink-850 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base text-ink-200">{t("exercises.appNote")}</p>
          <Link
            href={routePath("download", locale)}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            <DownloadIcon size={15} />
            {t("exercises.getApp")}
          </Link>
        </div>

        <p className="mt-8 text-xs text-ink-400">{t("docs.disclaimer")}</p>
      </article>
    </Container>
  );
};
