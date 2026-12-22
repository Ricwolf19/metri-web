import { describe, expect, it } from "vitest";

import { POPULAR_CALC_IDS } from "@/lib/calculators/popular";
import { CALCULATORS } from "@/lib/calculators/registry";

import { LIVE_CALC_IDS } from "./live-calc-ids";
import { LIVE_CALCS, LIVE_CONFIGS, LIVE_DEFAULTS } from "./live-calcs";

describe("live calculators", () => {
  it("are LIVE_CALC_IDS, in order, every one of them popular", () => {
    expect(LIVE_CALCS.map((c) => c.id)).toEqual([...LIVE_CALC_IDS]);
    for (const id of LIVE_CALC_IDS) expect(POPULAR_CALC_IDS).toContain(id);
  });

  it.each(LIVE_CALCS.map((c) => [c.id, c] as const))(
    "%s picks real fields and quick values the field accepts",
    (id, { fields, quick }) => {
      const config = CALCULATORS[id];
      const names = config.fields.map((f) => f.name);
      for (const name of fields) expect(names, name).toContain(name);
      for (const [name, values] of Object.entries(quick)) {
        expect(fields as readonly string[], name).toContain(name);
        const field = config.fields.find((f) => f.name === name);
        if (field?.kind !== "number") throw new Error(`${id}.${name}`);
        for (const v of values) {
          expect(v, `${id}.${name}`).toBeGreaterThanOrEqual(field.min ?? v);
          expect(v, `${id}.${name}`).toBeLessThanOrEqual(field.max ?? v);
          const steps = v / (field.step ?? 1);
          expect(Math.abs(steps - Math.round(steps)), `${id}.${name}`).toBe(0);
        }
      }
    },
  );

  it.each(LIVE_CALCS.map((c) => c.id))(
    "%s gives a result at its defaults and at every quick value",
    (id) => {
      const { compute } = LIVE_CONFIGS[id];
      expect(compute(LIVE_DEFAULTS[id])).not.toBeNull();
      for (const f of LIVE_CONFIGS[id].fields) {
        if (f.kind !== "number") continue;
        for (const p of f.presets ?? []) {
          expect(
            compute({ ...LIVE_DEFAULTS[id], [f.name]: p }),
            `${id}.${f.name}=${p}`,
          ).not.toBeNull();
        }
      }
    },
  );

  it("keeps the calculator's own math", () => {
    for (const { id } of LIVE_CALCS) {
      expect(LIVE_CONFIGS[id].compute).toBe(CALCULATORS[id].compute);
    }
  });
});
