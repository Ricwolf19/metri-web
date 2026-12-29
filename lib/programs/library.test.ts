import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/programs/[id]/export/route";
import { getDoc } from "@/lib/docs";
import type { Locale } from "@/lib/i18n/config";
import { en } from "@/lib/i18n/en";
import { es } from "@/lib/i18n/es";
import { alternatePathname } from "@/lib/i18n/routes";
import { getExercise } from "@/lib/training/library";

import {
  getPlans,
  getPrograms,
  getWarmups,
  PROGRAM_PAGE_IDS,
  programGuides,
  WARMUP_GUIDES,
} from "./catalog";
import {
  FIT_ORDER,
  FIT_QUESTIONS,
  focusVersions,
  planOf,
  programFit,
} from "./data/program-fit";
import { EXPORT_FORMATS, exportPath } from "./library";
import {
  appTrainingDir,
  copyName,
  PROGRAM_FILES,
  rewriteProgramFile,
} from "./sync";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const LOCALES: Locale[] = ["en", "es"];

describe("the built-in programs", () => {
  it.each(LOCALES)("prescribe every week of every slot in %s", (locale) => {
    for (const program of getPrograms(locale)) {
      expect(program.name, program.id).toBeTruthy();
      const weeks = program.phases.reduce((n, phase) => n + phase.weeks, 0);
      expect(weeks, program.id).toBe(program.weeks);
      for (const phase of program.phases)
        for (const split of phase.splits)
          for (const exercise of split.exercises) {
            const where = `${program.id} ${split.id} ${exercise.id}`;
            expect(exercise.weeks.length, where).toBe(phase.weeks);
            // A page of the exercise library stands behind every name.
            for (const { id } of [exercise, ...exercise.alternatives])
              expect(getExercise(id), `${where}: ${id}`).not.toBeNull();
            for (const group of exercise.weeks.flat()) {
              expect(group.sets, where).toBeGreaterThan(0);
              expect(group.repsMax, where).toBeGreaterThanOrEqual(
                group.repsMin,
              );
              expect(group.effort, where).toBeTruthy();
            }
          }
    }
  });

  it("name their phases and splits in the reader's language", () => {
    const [en, es] = LOCALES.map((l) =>
      getPrograms(l).flatMap((p) => p.phases.flatMap((f) => f.splits)),
    );
    expect(en.map((s) => s.id)).toEqual(es.map((s) => s.id));
    expect(getPrograms("es")[0].phases[0].name).toMatch(/^Fase 1/);
  });

  it("read single sets at one weight as one descending set", () => {
    const [foundations] = getPrograms("en");
    const bench = foundations.phases
      .find((p) => p.id === "r3w1")!
      .splits[0].exercises.find((e) => e.id === "barbell-bench-press")!;
    expect(bench.weeks[0]).toEqual([
      {
        role: null,
        sets: 3,
        repsMin: 4,
        repsMax: 8,
        scheme: "8-6-4",
        effort: "Failure",
      },
    ]);
  });

  it("read a top set and its back-offs apart", () => {
    const progression = getPrograms("en").find(
      (p) => p.id === "metri-progression",
    )!;
    const bench = progression.phases[0].splits[0].exercises[0];
    expect(bench.weeks[0]).toMatchObject([
      { role: null, scheme: "4 × 6", effort: "RIR 3-4" },
    ]);
    expect(bench.weeks[3]).toMatchObject([
      { role: "Top set", scheme: "1 × 6", effort: "RIR 0" },
      { role: "Back-off", scheme: "3 × 6", effort: "RIR 3-4" },
    ]);
  });
});

describe("find your plan", () => {
  it.each(LOCALES)(
    "has its words and a page for every answer in %s",
    (locale) => {
      const said: Record<string, string> = locale === "en" ? en : es;
      const ids = new Set(getPrograms(locale).map((p) => p.id));
      for (const question of FIT_ORDER) {
        expect(said[`programs.fit.q.${question}`], question).toBeTruthy();
        for (const option of FIT_QUESTIONS[question])
          expect(
            said[`programs.fit.a.${question}.${option}`],
            `${question}.${option}`,
          ).toBeTruthy();
      }
      for (const place of FIT_QUESTIONS.place)
        for (const days of FIT_QUESTIONS.days)
          for (const reserve of FIT_QUESTIONS.reserve) {
            const fit = programFit({
              place,
              days,
              reserve,
              trained: "years",
              pause: "none",
              lifts: "solid",
            });
            expect(ids.has(fit.programId), fit.programId).toBe(true);
          }
    },
  );
});

describe("a program with a version per focus", () => {
  it("is listed once and has a page for every version", () => {
    const listed = getPlans("en").map((p) => p.id);
    expect(new Set(listed.map(planOf)).size).toBe(listed.length);
    for (const { id } of getPrograms("en"))
      expect(listed, id).toContain(planOf(id));
    const versions = focusVersions("metri-foundations");
    expect(versions.map((v) => v.focus)).toEqual([
      "balanced",
      "lower",
      "upper",
    ]);
    for (const { focus, programId } of versions) {
      expect(PROGRAM_PAGE_IDS, programId).toContain(programId);
      for (const said of [en, es] as Record<string, string>[])
        expect(said[`programs.focus.${focus}`], focus).toBeTruthy();
    }
  });

  it("starts every version on the same first phase", () => {
    const phases = getPrograms("en")
      .filter((p) => planOf(p.id) === "metri-foundations")
      .map((p) => p.phases[0]);
    expect(phases).toHaveLength(3);
    for (const phase of phases) expect(phase).toEqual(phases[0]);
  });
});

describe("the library", () => {
  it("gives every program and warm-up an id of its own", () => {
    expect(new Set(PROGRAM_PAGE_IDS).size).toBe(PROGRAM_PAGE_IDS.length);
    expect(PROGRAM_PAGE_IDS.length).toBe(
      getPrograms("en").length + getWarmups("en").length,
    );
  });

  it.each(LOCALES)("links guides that exist in %s", (locale) => {
    const slugs = [
      ...getPrograms(locale).flatMap(programGuides),
      ...WARMUP_GUIDES,
    ];
    for (const slug of slugs) expect(getDoc(locale, slug), slug).toBeTruthy();
  });

  it("switches language on a program's page, id kept", () => {
    expect(alternatePathname("/programs/metri-home-3", "es")).toBe(
      "/es/programas/metri-home-3",
    );
    expect(alternatePathname("/es/programas/warmup-upper", "en")).toBe(
      "/programs/warmup-upper",
    );
  });
});

const download = (url: string, id: string) =>
  GET(new Request(new URL(url, "https://metrifitness.com")), {
    params: Promise.resolve({ id }),
  });

describe("GET /api/programs/<id>/export", () => {
  const MAGIC = { pdf: "%PDF-", xlsx: "PK", csv: "\uFEFF", md: "# " };
  const CASES = PROGRAM_PAGE_IDS.flatMap((id) =>
    LOCALES.map((locale) => ({ id, locale })),
  );

  // Every program in both languages: react-pdf throws on some page breaks that
  // others survive, so one sample proves nothing about the rest.
  it.each(CASES)(
    "gives $id in every format in $locale",
    async ({ id, locale }) => {
      for (const format of EXPORT_FORMATS) {
        const res = await download(exportPath(id, format, locale), id);
        expect(res.status).toBe(200);
        expect(res.headers.get("content-disposition")).toContain(
          `${id}-${locale}.${format}`,
        );
        const body = Buffer.from(await res.arrayBuffer()).toString("utf8");
        expect(body.startsWith(MAGIC[format]), `${id}.${format}`).toBe(true);
      }
    },
    20_000,
  );

  it("writes a CSV row per block of sets, numbers apart", async () => {
    const res = await download(
      exportPath("metri-progression", "csv", "en"),
      "metri-progression",
    );
    const lines = (await res.text()).trim().split("\r\n");
    expect(lines).toContain(
      'Phase 1,4,"Side A — Chest, shoulders, triceps",1,barbell-bench-press,Bench Press,2,3 × 6,3,6,6,RIR 3-4,180,Pause,',
    );
  });

  it("names every sheet of a workbook once", () => {
    for (const locale of LOCALES)
      for (const program of getPrograms(locale)) {
        const names = program.phases.map((p) => p.name.slice(0, 31));
        expect(new Set(names).size, program.id).toBe(names.length);
      }
  });

  it("refuses an unknown format or id", async () => {
    const id = "metri-foundations";
    expect(
      (await download(`/api/programs/${id}/export?format=docx`, id)).status,
    ).toBe(400);
    expect(
      (await download("/api/programs/nope/export?format=pdf", "nope")).status,
    ).toBe(404);
  });
});

/** CI has no app checkout and skips this (docs/two-repos.md). */
const APP = appTrainingDir(ROOT);

describe.skipIf(!existsSync(APP))("the copies against the app's", () => {
  it.each(PROGRAM_FILES)("%s is the app's", (file) => {
    expect(
      readFileSync(
        path.join(ROOT, "lib/programs/data", copyName(file)),
        "utf8",
      ),
    ).toBe(
      rewriteProgramFile(file, readFileSync(path.join(APP, file), "utf8")),
    );
  });
});
