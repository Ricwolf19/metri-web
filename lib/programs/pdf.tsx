import "server-only";

import { Fragment } from "react";

import {
  Document,
  G,
  Page,
  Path,
  renderToBuffer,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";

import { MARK_PATHS, MARK_TRANSFORM, MARK_VIEWBOX } from "@/lib/brand/mark";
import { createT, type Locale, type TFunction } from "@/lib/i18n/config";
import { registerPdfFonts } from "@/lib/pdf/fonts";
import { absoluteUrl } from "@/lib/utils";

import {
  phaseMeta,
  type PlannedExercise,
  type PlannedSets,
  type Program,
  type ProgramSplit,
  type Warmup,
} from "./catalog";
import { programPath } from "./library";

/**
 * A program or a warm-up on paper: ink on white, A4, to print and write on.
 * The app prints the same sheet for a program (app
 * `src/features/print/program-sheet.ts`): every split a table, every week a
 * column, an empty box per set for the weight. After a layout change, look at
 * every program in both languages: the tests only catch a page that throws.
 */

registerPdfFonts();

const INK = "#111113";
const MUTED = "#5c5c66";
const LINE = "#d4d4d8";
const BOX = "#a1a1aa";

/** Weeks across a portrait page with room to write; a longer phase wraps. */
const WEEKS_PER_TABLE = 4;
const NAME_SHARE = 34;
const WEEK_SHARE = (100 - NAME_SHARE) / WEEKS_PER_TABLE;

const s = StyleSheet.create({
  page: {
    color: INK,
    fontFamily: "Geist",
    fontSize: 9.5,
    lineHeight: 1.4,
    paddingTop: 32,
    paddingHorizontal: 32,
    paddingBottom: 48,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  brand: { flexDirection: "row", alignItems: "center" },
  brandName: { fontSize: 13, fontWeight: 700, marginLeft: 5 },
  mono: { fontFamily: "GeistMono", fontSize: 8, color: MUTED },
  title: { fontSize: 22, fontWeight: 700, lineHeight: 1.2 },
  lead: { fontSize: 11, color: MUTED, marginTop: 5 },
  facts: { fontFamily: "GeistMono", fontSize: 8.5, marginTop: 8 },
  about: { marginTop: 14 },
  aboutTitle: { fontWeight: 600, marginTop: 6 },
  aboutText: { color: MUTED },
  writeHint: { marginTop: 14, color: MUTED },
  phase: {
    marginTop: 18,
    paddingBottom: 4,
    borderBottomWidth: 1.5,
    borderBottomColor: INK,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  phaseName: { fontSize: 14, fontWeight: 700 },
  split: { fontSize: 11, fontWeight: 600, marginTop: 12, marginBottom: 4 },
  row: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: LINE,
    paddingVertical: 5,
  },
  headRow: { paddingVertical: 3 },
  nameCell: { width: `${NAME_SHARE}%`, paddingRight: 8 },
  weekCell: { width: `${WEEK_SHARE}%`, paddingRight: 6 },
  name: { fontWeight: 600 },
  meta: { fontSize: 8, color: MUTED },
  scheme: { fontFamily: "GeistMono", fontSize: 8 },
  boxes: { flexDirection: "row", flexWrap: "wrap", marginTop: 2 },
  box: {
    width: 17,
    height: 14,
    marginRight: 2,
    marginBottom: 2,
    borderWidth: 0.75,
    borderColor: BOX,
    borderRadius: 2,
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 0.5,
    borderBottomColor: LINE,
    paddingVertical: 11,
  },
  stepNumber: { width: 28, fontFamily: "GeistMono", color: MUTED },
  stepName: { flex: 1, fontSize: 13, fontWeight: 600, paddingRight: 12 },
  stepAmount: { width: 190, fontFamily: "GeistMono", fontSize: 10 },
  footer: {
    position: "absolute",
    left: 32,
    right: 32,
    bottom: 22,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

const Sheet = ({
  title,
  path,
  kicker,
  locale,
  t,
  children,
}: {
  title: string;
  path: string;
  kicker: string;
  locale: Locale;
  t: TFunction;
  children: React.ReactNode;
}) => (
  <Document
    title={title}
    author="Metri"
    creator="Metri"
    producer="Metri"
    language={locale}
  >
    <Page size="A4" style={s.page}>
      <View style={s.header}>
        <View style={s.brand}>
          <Svg width={22} height={22} viewBox={MARK_VIEWBOX}>
            <G transform={MARK_TRANSFORM}>
              {MARK_PATHS.map((d) => (
                <Path key={d} d={d} fill={INK} />
              ))}
            </G>
          </Svg>
          <Text style={s.brandName}>Metri</Text>
        </View>
        <Text style={s.mono}>{kicker}</Text>
      </View>
      {children}
      {/* No page number: a `render` text throws on some page counts
          (react-pdf 4.9, "unsupported number"). */}
      <View style={s.footer} fixed>
        <Text style={s.mono}>
          {t("programs.madeWith")} ·{" "}
          {absoluteUrl(path).replace(/^https?:\/\//, "")}
        </Text>
      </View>
    </Page>
  </Document>
);

/** How many characters of `scheme` text fit a week's column. */
const LINE_CHARS = 17;

/** "4 × 12 · Failure" on one line, or the effort under it when it won't fit. */
const setLines = ({ scheme, effort }: PlannedSets): string[] => {
  if (!effort) return [scheme];
  const line = `${scheme} · ${effort}`;
  return line.length <= LINE_CHARS ? [line] : [scheme, effort];
};

const SetBlock = ({ group }: { group: PlannedSets }) => (
  <View style={{ marginBottom: 2 }}>
    {group.role && <Text style={s.meta}>{group.role}</Text>}
    {setLines(group).map((line) => (
      <Text key={line} style={s.scheme}>
        {line}
      </Text>
    ))}
    <View style={s.boxes}>
      {Array.from({ length: group.sets }, (_, i) => (
        <View key={i} style={s.box} />
      ))}
    </View>
  </View>
);

const ExerciseRow = ({
  exercise,
  weeks,
  t,
}: {
  exercise: PlannedExercise;
  weeks: number[];
  t: TFunction;
}) => (
  <View style={s.row} wrap={false}>
    <View style={s.nameCell}>
      <Text style={s.name}>{exercise.name}</Text>
      <Text style={s.meta}>
        {[
          `${t("programs.rest")} ${exercise.rest}`,
          ...exercise.cues.map((cue) => cue.label),
        ].join(" · ")}
      </Text>
      {exercise.alternatives.length > 0 && (
        <Text style={s.meta}>
          {t("programs.or", {
            names: exercise.alternatives.map((a) => a.name).join(", "),
          })}
        </Text>
      )}
    </View>
    {weeks.map((week) => (
      <View key={week} style={s.weekCell}>
        {exercise.weeks[week].map((group, i) => (
          <SetBlock key={i} group={group} />
        ))}
      </View>
    ))}
  </View>
);

/**
 * A split's table as loose rows: direct children of the page, since the
 * renderer computes broken positions when nested wrappers split across pages.
 * `heading` and the table's head never end a page without the first exercise.
 */
const splitRows = ({
  split,
  weeks,
  heading,
  t,
}: {
  split: ProgramSplit;
  weeks: number[];
  heading: React.ReactNode;
  t: TFunction;
}) => {
  const key = `${split.id}-${weeks[0]}`;
  return split.exercises.map((exercise, i) => {
    const row = <ExerciseRow exercise={exercise} weeks={weeks} t={t} />;
    if (i > 0) return <Fragment key={`${key}-${i}`}>{row}</Fragment>;
    return (
      <View key={key} wrap={false}>
        {heading}
        <Text style={s.split}>{split.name}</Text>
        <View style={[s.row, s.headRow]}>
          <Text style={[s.mono, s.nameCell]}>{t("programs.exercise")}</Text>
          {weeks.map((week) => (
            <Text key={week} style={[s.mono, s.weekCell]}>
              {t("programs.week", { n: week + 1 })}
            </Text>
          ))}
        </View>
        {row}
      </View>
    );
  });
};

const About = ({ title, lines }: { title: string; lines: string[] }) => (
  <View wrap={false}>
    <Text style={s.aboutTitle}>{title}</Text>
    {lines.map((line) => (
      <Text key={line} style={s.aboutText}>
        {line}
      </Text>
    ))}
  </View>
);

const weekChunks = (weeks: number): number[][] =>
  Array.from({ length: Math.ceil(weeks / WEEKS_PER_TABLE) }, (_, chunk) =>
    Array.from(
      { length: Math.min(WEEKS_PER_TABLE, weeks - chunk * WEEKS_PER_TABLE) },
      (_, i) => chunk * WEEKS_PER_TABLE + i,
    ),
  );

export const renderProgramPdf = (
  program: Program,
  locale: Locale,
): Promise<Buffer> => {
  const t = createT(locale);
  const { more } = program;
  return renderToBuffer(
    <Sheet
      title={program.name}
      path={programPath(program.id, locale)}
      kicker={t("programs.eyebrow")}
      locale={locale}
      t={t}
    >
      <Text style={s.title}>{program.name}</Text>
      <Text style={s.lead}>{program.description}</Text>
      <Text style={s.facts}>{program.facts.join("  ·  ")}</Text>
      <View style={s.about}>
        <About title={t("programs.who")} lines={[more.who]} />
        <About title={t("programs.needs")} lines={[more.needs]} />
        <About title={t("programs.runs")} lines={more.runs} />
        {more.plainly && (
          <About title={t("programs.plainly")} lines={[more.plainly]} />
        )}
      </View>
      <Text style={s.writeHint}>{t("programs.writeHint")}</Text>
      {program.phases.flatMap((phase) =>
        phase.splits.flatMap((split, nth) =>
          weekChunks(phase.weeks).flatMap((weeks, chunk) =>
            splitRows({
              split,
              weeks,
              t,
              heading: nth === 0 && chunk === 0 && (
                <View style={s.phase}>
                  <Text style={s.phaseName}>{phase.name}</Text>
                  <Text style={s.mono}>{phaseMeta(phase, t)}</Text>
                </View>
              ),
            }),
          ),
        ),
      )}
    </Sheet>,
  );
};

export const renderWarmupPdf = (
  warmup: Warmup,
  locale: Locale,
): Promise<Buffer> => {
  const t = createT(locale);
  return renderToBuffer(
    <Sheet
      title={warmup.name}
      path={programPath(warmup.id, locale)}
      kicker={t("programs.warmups")}
      locale={locale}
      t={t}
    >
      <Text style={s.title}>{warmup.name}</Text>
      <Text style={s.lead}>{warmup.description}</Text>
      <View style={{ marginTop: 14 }}>
        {warmup.steps.map((step, i) => (
          <View key={step.name} style={s.step} wrap={false}>
            <Text style={s.stepNumber}>{i + 1}</Text>
            <Text style={s.stepName}>{step.name}</Text>
            <Text style={s.stepAmount}>{step.detail}</Text>
          </View>
        ))}
      </View>
    </Sheet>,
  );
};
