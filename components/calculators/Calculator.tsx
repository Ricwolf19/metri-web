"use client";

import { usePathname, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { FieldInputs } from "@/components/calculators/FieldInputs";
import { ResultPanel } from "@/components/calculators/ResultPanel";
import { SaveCalcButton } from "@/components/calculators/SaveCalcButton";
import { ShareDialog } from "@/components/calculators/ShareDialog";
import { UnitsToggle } from "@/components/calculators/UnitsToggle";
import { XIcon } from "@/components/icons";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { StableLabel } from "@/components/ui/StableLabel";
import { track } from "@/lib/analytics/track";
import { useSession } from "@/lib/auth/client";
import { useI18n, useT } from "@/lib/i18n";
import {
  convertible,
  readStoredUnits,
  storeUnits,
  type Units,
} from "@/lib/calculators/display-units";
import {
  applyFactsToValues,
  loadPrefillFacts,
} from "@/lib/calculators/prefill";
import { CALCULATORS } from "@/lib/calculators/registry";
import { buildSearch, hasUrlState, readState } from "@/lib/calculators/share";
import {
  type CalcConfig,
  type CalcId,
  type CalcValues,
  resultNoteKey,
} from "@/lib/calculators/types";
import { cn } from "@/lib/utils";

const numeric = (s: string) => Number(s.replace(/[^0-9.-]/g, ""));

const DeltaBar = ({
  config,
  a,
  b,
}: {
  config: CalcConfig;
  a: CalcValues;
  b: CalcValues;
}) => {
  const t = useT();
  const ra = config.compute(a);
  const rb = config.compute(b);
  if (!ra || !rb) return null;
  const delta = numeric(rb.primaryValue) - numeric(ra.primaryValue);
  const unit = ra.primaryUnit ? ` ${ra.primaryUnit}` : "";
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-ink-600 bg-ink-850 px-4 py-4 sm:px-5">
      <span className="text-sm font-medium text-ink-300">
        {t("calc.difference")} (B − A)
      </span>
      <span
        className={cn(
          "font-mono text-lg font-bold tabular-nums",
          delta === 0 ? "text-ink-300" : "text-brand",
        )}
      >
        {delta > 0 ? "+" : ""}
        <AnimatedNumber value={delta.toLocaleString("en-US")} />
        {unit}
      </span>
    </div>
  );
};

const ScenarioBadge = ({ tag, id }: { tag: "A" | "B"; id: string }) => {
  const t = useT();
  return (
    <div className="flex items-center gap-2">
      <span
        aria-hidden
        className="flex h-6 w-6 items-center justify-center rounded-md border border-ink-600 bg-ink-900 text-xs font-bold text-accent"
      >
        {tag}
      </span>
      <span id={id} className="text-sm font-medium text-ink-300">
        {tag === "A" ? t("calc.scenarioA") : t("calc.scenarioB")}
      </span>
    </div>
  );
};

/** Debounce a value so the result/chart only recompute once input settles —
 * dragging a slider or typing fast no longer thrashes the UI. */
const useDebouncedValue = <T,>(value: T, delay: number): T => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

/**
 * The result, spoken: one persistent polite region per panel, so a screen
 * reader hears the new number once the input settles (a slower debounce than
 * the panel's, or a slider drag would read every stop). It sits beside the
 * visual panel, never around the rolling digits.
 */
const ResultAnnouncer = ({
  config,
  values,
  units,
  prefix,
}: {
  config: CalcConfig;
  values: CalcValues;
  units: Units;
  prefix?: string;
}) => {
  const t = useT();
  const result = useMemo(() => config.compute(values), [config, values]);
  const noteKey = result && resultNoteKey(result, units === "imperial");
  const text = result
    ? [
        `${t(result.primaryLabelKey)}: ${result.primaryValue}${result.primaryUnit ? ` ${result.primaryUnit}` : ""}`,
        noteKey ? t(noteKey) : null,
      ]
        .filter(Boolean)
        .join(". ")
    : t("calc.noResult");
  const spoken = useDebouncedValue(prefix ? `${prefix}. ${text}` : text, 700);
  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {spoken}
    </p>
  );
};

export const Calculator = ({ id }: { id: CalcId }) => {
  const config = CALCULATORS[id];
  const { t, locale } = useI18n();
  const scenarioId = useId();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hasUnits = config.fields.some(
    (f) => f.kind === "number" && convertible(f.unit),
  );
  /** The person changed something: a prefill landing later must not undo it. */
  const touched = useRef(false);

  const [units, setUnits] = useState<Units>(readStoredUnits);
  const setUnitsPersist = (u: Units) => {
    touched.current = true;
    setUnits(u);
    storeUnits(u);
  };

  const [prefilled, setPrefilled] = useState(false);

  const [initial] = useState(() =>
    readState(config, (k) => searchParams.get(k)),
  );
  const [urlHasState] = useState(() =>
    hasUrlState(config, (k) => searchParams.get(k)),
  );
  const [a, setA] = useState<CalcValues>(initial.a);
  const [compare, setCompare] = useState(initial.compare);
  const [b, setB] = useState<CalcValues>(initial.b);

  // Debounced copies drive the result panel + chart so they don't recompute on
  // every keystroke / slider tick (inputs themselves stay instant). The charts
  // and the rolling number tween between values, so a short settle time is
  // enough for the result to feel live without thrashing.
  const aDebounced = useDebouncedValue(a, 250);
  const bDebounced = useDebouncedValue(b, 250);

  const search = buildSearch(config, a, b, compare);
  const canSave = useMemo(() => config.compute(a) !== null, [config, a]);

  const lastTracked = useRef<string | null>(null);
  useEffect(() => {
    if (!config.compute(a)) return;
    if (lastTracked.current === id) return;
    const timer = setTimeout(() => {
      lastTracked.current = id;
      track("calculator_used", { calculator: id });
    }, 1500);
    return () => clearTimeout(timer);
  }, [config, id, a]);

  /** Mirror the inputs into the URL so a result stays shareable.
   *
   * React state is the source of truth — the URL is only a snapshot — so this
   * uses the native History API instead of `router.replace`. Next syncs
   * `usePathname` / `useSearchParams` from it, but does NOT request the route's
   * RSC payload: `router.replace` fired one ~10KB round-trip per keystroke,
   * which a slider drag turned into hundreds.
   *
   * Debounced because Safari throttles `replaceState` past roughly 100 calls
   * per 30s, and a drag blows through that on its own. */
  const urlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const commit = useCallback(
    (nextA: CalcValues, nextB: CalcValues, nextCompare: boolean) => {
      const qs = buildSearch(config, nextA, nextB, nextCompare);
      if (urlTimer.current) clearTimeout(urlTimer.current);
      urlTimer.current = setTimeout(() => {
        window.history.replaceState(null, "", `${pathname}?${qs}`);
      }, 300);
    },
    [config, pathname],
  );

  useEffect(
    () => () => {
      if (urlTimer.current) clearTimeout(urlTimer.current);
    },
    [],
  );

  // One-time prefill from what we know about the signed-in user (profile,
  // synced logs, saved calculations), only on a fresh visit (no shared or
  // edited state in the URL). Runs client-side so the page stays statically
  // generated. Values stay fully editable afterwards. It waits for the client
  // session the header reads anyway, so a visitor sends no request; the read
  // is a GET that never rejects, so a failure leaves the form as it is
  // (METRI-WEB-B); and an edit made before the facts land wins.
  const { data: session, isPending: sessionPending } = useSession();
  const signedIn = session != null;
  const prefillDone = useRef(false);
  useEffect(() => {
    if (sessionPending || prefillDone.current) return;
    // Aborted on cleanup and asked again by the next run (Strict Mode, a
    // route <Activity> hid), so only an answer marks the prefill done.
    const controller = new AbortController();
    void loadPrefillFacts({
      signedIn,
      urlHasState,
      signal: controller.signal,
    }).then((facts) => {
      if (controller.signal.aborted) return;
      prefillDone.current = true;
      if (!facts || touched.current) return;
      const { values, changed } = applyFactsToValues(config, a, facts);
      if (changed) {
        setA(values);
        setPrefilled(true);
        commit(values, b, compare);
      }
      if (hasUnits) {
        setUnits(facts.unitsPreference === "lb" ? "imperial" : "metric");
      }
    });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionPending, signedIn]);

  const updateA = (name: string, val: number | string) => {
    touched.current = true;
    const next = { ...a, [name]: val };
    setA(next);
    commit(next, b, compare);
  };
  const updateB = (name: string, val: number | string) => {
    touched.current = true;
    const next = { ...b, [name]: val };
    setB(next);
    commit(a, next, compare);
  };
  const toggleCompare = () => {
    touched.current = true;
    const next = !compare;
    const nextB = next ? { ...a } : b;
    setCompare(next);
    setB(nextB);
    commit(a, nextB, next);
    track("compare_toggled", { calculator: id, on: next });
  };

  return (
    <div className="rounded-card border border-ink-600 bg-ink-800 p-4 sm:p-6">
      {/* The actions sit on top, ahead of anything whose height depends on
          the inputs (prefill notice, out-of-range errors, compare columns),
          so they never move while you use the calculator. */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        {hasUnits ? (
          <UnitsToggle value={units} onChange={setUnitsPersist} />
        ) : null}
        <div
          role="group"
          aria-label={t("calc.actions")}
          className="flex flex-wrap items-center gap-2 sm:ml-auto"
        >
          <ShareDialog calcId={id} locale={locale} search={search} />
          <SaveCalcButton id={id} values={a} canSave={canSave} />
          <button
            type="button"
            onClick={toggleCompare}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-field border px-3.5 text-xs font-medium transition-colors",
              "focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none",
              compare
                ? "border-transparent bg-brand text-brand-contrast hover:bg-brand/90"
                : "border-brand/40 text-brand hover:bg-brand/10",
            )}
          >
            <StableLabel
              labels={[t("calc.compare"), t("calc.compareExit")]}
              current={compare ? t("calc.compareExit") : t("calc.compare")}
            />
          </button>
        </div>
      </div>
      {prefilled && (
        <div className="mb-5 flex items-center gap-2 rounded-field border border-brand/25 bg-brand/5 px-3 py-2 text-xs text-ink-300">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
          <span>{t("calc.profilePrefilled")}</span>
          <button
            type="button"
            onClick={() => setPrefilled(false)}
            aria-label={t("toast.dismiss")}
            className="-m-1.5 ml-auto shrink-0 rounded-md p-1.5 text-ink-400 transition-colors hover:text-ink-100 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
          >
            <XIcon size={14} />
          </button>
        </div>
      )}

      {compare ? (
        <div className="space-y-6">
          <div className="grid gap-x-6 gap-y-8 md:grid-cols-2">
            {/* Each column is a named group: both hold the same controls
                ("Increase weight" twice), and the group says which is which. */}
            <div
              role="group"
              aria-labelledby={`${scenarioId}-a`}
              className="space-y-4"
            >
              <ScenarioBadge tag="A" id={`${scenarioId}-a`} />
              <FieldInputs
                config={config}
                values={a}
                units={units}
                onChange={updateA}
              />
              <ResultPanel
                config={config}
                values={aDebounced}
                units={units}
                compact
              />
              <ResultAnnouncer
                config={config}
                values={aDebounced}
                units={units}
                prefix={t("calc.scenarioA")}
              />
            </div>
            <div
              role="group"
              aria-labelledby={`${scenarioId}-b`}
              className="space-y-4"
            >
              <ScenarioBadge tag="B" id={`${scenarioId}-b`} />
              <FieldInputs
                config={config}
                values={b}
                units={units}
                onChange={updateB}
              />
              <ResultPanel
                config={config}
                values={bDebounced}
                units={units}
                compact
              />
              <ResultAnnouncer
                config={config}
                values={bDebounced}
                units={units}
                prefix={t("calc.scenarioB")}
              />
            </div>
          </div>
          <DeltaBar config={config} a={aDebounced} b={bDebounced} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Result as a full-width band on top. Deliberately not sticky: a
              pinned panel covered the inputs on short viewports. */}
          <ResultPanel config={config} values={aDebounced} units={units} />
          <ResultAnnouncer config={config} values={aDebounced} units={units} />
          <FieldInputs
            config={config}
            values={a}
            units={units}
            onChange={updateA}
            columns
          />
        </div>
      )}
    </div>
  );
};
