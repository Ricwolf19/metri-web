import { Facts } from "@/components/programs/Facts";
import { FocusLinks } from "@/components/programs/FocusLinks";
import { KeepIt } from "@/components/programs/KeepIt";
import { PlanCards } from "@/components/programs/PlanCards";
import { ProgramShell } from "@/components/programs/ProgramShell";
import { SplitTable } from "@/components/programs/SplitTable";
import { createT, type Locale } from "@/lib/i18n/config";
import {
  getPlans,
  getWarmup,
  phaseMeta,
  type Program,
  programGuides,
} from "@/lib/programs/catalog";
import { planOf } from "@/lib/programs/data/program-fit";

/**
 * One of the app's built-in programs, whole: what it is and who it is for,
 * the files to keep it as, then every phase and split with each week's sets.
 * Only the first split starts open; the HTML carries them all.
 */
export const ProgramArticle = ({
  program,
  locale,
}: {
  program: Program;
  locale: Locale;
}) => {
  const t = createT(locale);
  const { more } = program;
  const anchor = program.home ? "home" : "gym";
  const warmup = getWarmup("warmup-general", locale);
  const about = [
    { title: t("programs.who"), lines: [more.who] },
    { title: t("programs.needs"), lines: [more.needs] },
    { title: t("programs.runs"), lines: more.runs },
    ...(more.plainly
      ? [{ title: t("programs.plainly"), lines: [more.plainly] }]
      : []),
  ];

  return (
    <ProgramShell
      item={program}
      others={{
        title: t("programs.otherPrograms"),
        items: getPlans(locale).filter((p) => p.id !== planOf(program.id)),
      }}
      section={{ title: t(`programs.${anchor}`), anchor }}
      schema={{
        "@type": "ExercisePlan",
        activityDuration: `P${program.weeks}W`,
        isAccessibleForFree: true,
      }}
      guides={programGuides(program)}
      locale={locale}
      className="max-w-4xl"
    >
      <div className="mt-4">
        <Facts items={program.facts} />
      </div>
      <FocusLinks
        programId={program.id}
        current={program.id}
        hint
        t={t}
        locale={locale}
        className="mt-6"
      />
      <KeepIt id={program.id} kind="program" locale={locale} className="mt-8" />

      <dl className="mt-12 max-w-measure space-y-6">
        {about.map(({ title, lines }) => (
          <div key={title}>
            <dt className="font-semibold text-ink-50">{title}</dt>
            {lines.map((line) => (
              <dd key={line} className="mt-1 text-base longform text-ink-200">
                {line}
              </dd>
            ))}
          </div>
        ))}
      </dl>

      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight text-ink-50">
          {t("programs.plan")}
        </h2>
        <p className="mt-2 max-w-measure text-base longform text-ink-300">
          {t("programs.planHint")}
        </p>
        {program.phases.map((phase, p) => (
          <section key={phase.id} className="mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-lg font-semibold text-ink-50">
                {phase.name}
              </h3>
              <p className="font-mono text-xs text-ink-400">
                {phaseMeta(phase, t)}
              </p>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3">
              {phase.splits.map((split, i) => (
                <SplitTable
                  key={split.id}
                  split={split}
                  weeks={phase.weeks}
                  open={p === 0 && i === 0}
                  locale={locale}
                />
              ))}
            </div>
          </section>
        ))}
      </section>

      {warmup && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-ink-50">
            {t("programs.pairWarmup")}
          </h2>
          <PlanCards items={[warmup]} locale={locale} />
        </section>
      )}
    </ProgramShell>
  );
};
