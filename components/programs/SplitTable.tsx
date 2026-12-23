import Link from "next/link";

import { ChevronDownIcon } from "@/components/icons";
import { Disclosure } from "@/components/ui/disclosure";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createT, type Locale, type TFunction } from "@/lib/i18n/config";
import type {
  PlannedExercise,
  PlannedSets,
  ProgramSplit,
} from "@/lib/programs/catalog";
import { exercisePath } from "@/lib/training/library";

const Sets = ({ groups }: { groups: PlannedSets[] }) => (
  <ul className="space-y-1">
    {groups.map((group, i) => (
      <li key={i}>
        {group.role && (
          <span className="block text-xs text-ink-400">{group.role}</span>
        )}
        <span className="font-mono text-sm whitespace-nowrap text-ink-50">
          {group.scheme}
        </span>
        {group.effort && (
          <span className="block font-mono text-xs whitespace-nowrap text-ink-400">
            {group.effort}
          </span>
        )}
      </li>
    ))}
  </ul>
);

const ExerciseCell = ({
  exercise,
  locale,
  t,
}: {
  exercise: PlannedExercise;
  locale: Locale;
  t: TFunction;
}) => (
  <>
    <Link
      href={exercisePath(exercise.id, locale)}
      className="text-base font-medium text-ink-50 underline decoration-ink-500 underline-offset-4 hover:decoration-brand"
    >
      {exercise.name}
    </Link>
    <span className="mt-1 block text-xs text-ink-400">
      {t("programs.rest")}{" "}
      <span className="font-mono text-ink-300">{exercise.rest}</span>
      {exercise.cues.map((cue) => (
        <span key={cue.label}>
          {" · "}
          <span className="text-ink-200">{cue.label}</span>
          {cue.detail && `: ${cue.detail}`}
        </span>
      ))}
    </span>
    {exercise.alternatives.length > 0 && (
      <span className="mt-0.5 block text-xs text-ink-400">
        {t("programs.or", {
          names: exercise.alternatives.map((a) => a.name).join(", "),
        })}
      </span>
    )}
  </>
);

/** One split of a phase, folded under its name: an exercise a row, a week a
 * column. */
export const SplitTable = ({
  split,
  weeks,
  open,
  locale,
}: {
  split: ProgramSplit;
  weeks: number;
  open: boolean;
  locale: Locale;
}) => {
  const t = createT(locale);
  return (
    <Disclosure
      open={open}
      className="group rounded-card border border-ink-600 bg-ink-800"
    >
      <summary className="flex cursor-pointer items-center justify-between gap-3 rounded-card px-5 py-4 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none">
        <span className="min-w-0">
          <span className="block font-semibold text-ink-50">{split.name}</span>
          <span className="block text-sm text-ink-400">
            {t("programs.exerciseCount", { n: split.exercises.length })}
          </span>
        </span>
        <ChevronDownIcon
          size={18}
          className="shrink-0 text-ink-400 transition-transform group-disclosure-open:rotate-180"
        />
      </summary>
      <div className="min-w-0">
        <Table frameClassName="my-0 grid grid-cols-1 rounded-t-none border-0 border-t">
          <TableHeader>
            <TableRow>
              <TableHead>{t("programs.exercise")}</TableHead>
              {Array.from({ length: weeks }, (_, i) => (
                <TableHead key={i} className="whitespace-nowrap">
                  {t("programs.week", { n: i + 1 })}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {split.exercises.map((exercise) => (
              <TableRow key={exercise.id}>
                <TableCell className="min-w-56">
                  <ExerciseCell exercise={exercise} locale={locale} t={t} />
                </TableCell>
                {exercise.weeks.map((groups, i) => (
                  <TableCell key={i}>
                    <Sets groups={groups} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Disclosure>
  );
};
