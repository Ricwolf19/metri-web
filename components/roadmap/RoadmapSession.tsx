"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { saveRoadmap } from "@/app/roadmap/actions";
import { Diagnostic } from "@/components/roadmap/Diagnostic";
import { RoadmapOverview } from "@/components/roadmap/RoadmapOverview";
import { RoadmapStatus } from "@/components/roadmap/RoadmapStatus";
import { PlanSummary } from "@/components/roadmap/PlanSummary";
import { RoadmapHistory } from "@/components/roadmap/RoadmapHistory";
import { RoadmapTimeline } from "@/components/roadmap/RoadmapTimeline";
import { FlowStart } from "@/components/shared/FlowStart";
import { StickyColumn } from "@/components/shared/StickyColumn";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { readOwn } from "@/lib/account/read-own";
import { track } from "@/lib/analytics/track";
import { useSession } from "@/lib/auth/client";
import { readStoredUnits } from "@/lib/calculators/display-units";
import type { CalcFacts } from "@/lib/calculators/prefill";
import { useI18n } from "@/lib/i18n";
import {
  type Answers,
  GOAL_PARAM,
  goalFromParam,
} from "@/lib/roadmap/diagnostic";
import type { RoadmapLoad } from "@/lib/roadmap/load";
import { readLocalRoadmap, writeLocalRoadmap } from "@/lib/roadmap/local";
import { nearbyFor } from "@/lib/roadmap/nearby";
import { recommend } from "@/lib/roadmap/recommend";
import {
  keepRoadmap,
  markStep,
  type RoadmapState,
  startRoadmap,
} from "@/lib/roadmap/state";
import { roadmapSteps, schedule, type StepId } from "@/lib/roadmap/steps";

type Loaded = {
  signedIn: boolean;
  /** The account's plan couldn't be read; offer a retry, never a new plan. */
  failed: boolean;
  /** The plan the account keeps (signed in only). */
  kept: RoadmapState | null;
  /** A result not kept yet. A visitor's lives in this browser and is all a
   * visitor has; a signed-in retake lives on this page only, so a shared
   * browser never holds an account's answers. */
  draft: RoadmapState | null;
  /** The draft is the one stored in this browser (made as a visitor). */
  draftLocal: boolean;
  facts: CalcFacts | null;
};

/** The route that serves the signed-in account's roadmap (`app/api/me`). */
const ROADMAP_PATH = "/api/me/roadmap";

/** The page's state from the account's answer (null: the read failed) and
 * the draft this browser holds. */
const toLoaded = (
  res: RoadmapLoad | null,
  local: RoadmapState | null,
): Loaded => {
  if (res === null) {
    // Signed in, but the plan couldn't be fetched: a retry, never "no plan".
    return {
      signedIn: true,
      failed: true,
      kept: null,
      draft: local,
      draftLocal: local !== null,
      facts: null,
    };
  }
  if (!res.signedIn) {
    return {
      signedIn: false,
      failed: false,
      kept: null,
      draft: local,
      draftLocal: true,
      facts: null,
    };
  }
  return {
    signedIn: true,
    failed: res.readFailed,
    kept: res.roadmap,
    draft: local,
    draftLocal: local !== null,
    facts: res.facts,
  };
};

const prefersImperial = (facts: CalcFacts | null) =>
  readStoredUnits() === "imperial" || facts?.unitsPreference === "lb";

/** A plan's phase and step count, for the history entry it leaves. */
const summarize = (state: RoadmapState) => {
  const plan = recommend(state.answers);
  return {
    state,
    phase: plan.phase,
    total: roadmapSteps({ answers: state.answers, plan, done: state.done })
      .length,
  };
};

/**
 * The roadmap page's client half. Until it knows who is here and what they
 * have, it shows the static `intro` with Start waiting; with no plan, the
 * same intro with Start on, and Start opens the diagnostic. Every diagnostic
 * result starts as a draft: a visitor's stays in this browser (and says it's
 * temporary), a signed-in one waits on this page for "Keep this plan". Only a
 * kept plan is written to the `roadmap` row, and it is never replaced until
 * the person keeps another result, so the test can be taken as often as they
 * like. A link with a goal (`?goal=lose_fat`, from shared and campaign links) skips
 * Start for someone with no plan: the diagnostic opens with that goal
 * answered. Someone with a plan sees their plan; the link changes nothing.
 * The page's Suspense (fallback: the intro) covers the search params.
 */
export const RoadmapSession = ({
  docTitles,
  intro,
}: {
  docTitles: Record<string, string>;
  /** The static intro (`RoadmapIntro`), also the page's Suspense fallback. */
  intro: React.ReactNode;
}) => {
  const { t } = useI18n();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  /** The goal a link opened the page with, spent once a result is made. */
  const [linkedGoal, setLinkedGoal] = useState(() =>
    goalFromParam(searchParams.get(GOAL_PARAM)),
  );
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  /** Start was pressed on the intro, or a link chose the goal: the
   * diagnostic is open (unless there is a plan to show). */
  const [started, setStarted] = useState(linkedGoal !== null);
  const [retaking, setRetaking] = useState(false);
  const [keeping, setKeeping] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const {
    data: session,
    isPending: sessionPending,
    error: sessionError,
  } = useSession();
  /** Who is here: an account, a visitor, or unknown (the session itself
   * couldn't be read, e.g. a flaky network on first load). */
  const who =
    session != null ? "account" : sessionError ? "unknown" : "visitor";
  /** The session and attempt last loaded: a session refetch on focus doesn't
   * load the page again. */
  const loadedFor = useRef<string | null>(null);

  // A visitor's plan is the one in this browser, so a visitor asks the server
  // nothing; the client session (the header reads it anyway) says which. An
  // account's plan is a GET that never rejects (`readOwn`, METRI-WEB-B). When
  // the session couldn't be read, the server is asked, since it knows; if it
  // can't be reached either, the page is the visitor's, which never writes to
  // the server, so a signed-in person offline loses nothing.
  useEffect(() => {
    if (sessionPending) return;
    const key = `${who}:${attempt}`;
    if (loadedFor.current === key) return;
    const controller = new AbortController();
    const read: Promise<RoadmapLoad | null> =
      who === "account"
        ? readOwn<RoadmapLoad>(ROADMAP_PATH, controller.signal)
        : who === "unknown"
          ? readOwn<RoadmapLoad>(ROADMAP_PATH, controller.signal).then(
              (res) => res ?? { signedIn: false },
            )
          : Promise.resolve({ signedIn: false });
    void read.then((res) => {
      if (controller.signal.aborted) return;
      loadedFor.current = key;
      setLoaded(toLoaded(res, readLocalRoadmap()));
    });
    return () => controller.abort();
  }, [sessionPending, who, attempt]);

  // The intro's DOM is kept from here to the ready intro below: both are a
  // `FlowStart` at the top of what this renders.
  if (!loaded) return <FlowStart>{intro}</FlowStart>;

  if (loaded.failed) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-xl rounded-card border border-ink-600 bg-ink-800 p-6 text-center"
      >
        <p className="text-sm text-ink-200">{t("roadmap.loadError")}</p>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => {
            setLoaded(null);
            setAttempt((n) => n + 1);
          }}
        >
          {t("roadmap.retry")}
        </Button>
      </div>
    );
  }

  const { kept, draft, facts, signedIn } = loaded;
  const state = draft ?? kept;
  const plan = state ? recommend(state.answers) : null;
  const steps =
    state && plan
      ? roadmapSteps({ answers: state.answers, plan, done: state.done })
      : [];

  /** A draft changed: in this browser if that's where it lives. */
  const setDraft = (next: RoadmapState | null, local: boolean) => {
    if (local) writeLocalRoadmap(next);
    setLoaded({ ...loaded, draft: next, draftLocal: next !== null && local });
  };

  const complete = (answers: Answers) => {
    const now = new Date();
    if (signedIn) {
      // A retake never touches the kept plan, and replaces any older draft
      // (including one this browser held from before signing in).
      if (loaded.draftLocal) writeLocalRoadmap(null);
      setDraft(startRoadmap(answers, now, null), false);
    } else {
      setDraft(
        startRoadmap(answers, now, draft ? summarize(draft) : null),
        true,
      );
    }
    setRetaking(false);
    setStarted(false);
    setLinkedGoal(null);
    track("roadmap_created", {
      phase: recommend(answers).phase,
      retake: state !== null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!state && !started) {
    return <FlowStart start={() => setStarted(true)}>{intro}</FlowStart>;
  }

  if (!state || !plan || retaking) {
    return (
      <Diagnostic
        previous={state?.answers ?? null}
        facts={facts}
        imperial={prefersImperial(facts)}
        goal={linkedGoal}
        onComplete={complete}
        onCancel={state ? () => setRetaking(false) : undefined}
      />
    );
  }

  const keep = async () => {
    if (!draft) return;
    setKeeping(true);
    const next = keepRoadmap(draft, new Date(), kept ? summarize(kept) : null);
    const res = await saveRoadmap(next).catch(() => ({ ok: false }) as const);
    setKeeping(false);
    if (!res.ok) {
      toast({ title: t("roadmap.saveError"), variant: "error" });
      return;
    }
    if (loaded.draftLocal) writeLocalRoadmap(null);
    setLoaded({ ...loaded, kept: next, draft: null, draftLocal: false });
    toast({ title: t("roadmap.kept"), variant: "success" });
    track("roadmap_kept", { phase: plan.phase, replaced: kept !== null });
  };

  const toggle = (id: StepId, done: boolean) => {
    const next = markStep(state, id, done, new Date());
    track("roadmap_step", { step: id, done });
    if (draft) {
      setDraft(next, loaded.draftLocal || !signedIn);
      return;
    }
    setLoaded({ ...loaded, kept: next });
    void saveRoadmap(next)
      .catch(() => ({ ok: false }) as const)
      .then((res) => {
        if (!res.ok) toast({ title: t("roadmap.saveError"), variant: "error" });
      });
  };
  const retake = () => setRetaking(true);
  const when = schedule(state.startedAt, plan, new Date());

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_auto_1fr] lg:items-start">
      <RoadmapStatus
        status={
          !signedIn
            ? { kind: "guest" }
            : draft
              ? {
                  kind: "draft",
                  replacing: kept
                    ? {
                        phase: recommend(kept.answers).phase,
                        startedAt: kept.startedAt,
                      }
                    : null,
                  keeping,
                  onKeep: () => void keep(),
                  onDiscard: () => setDraft(null, loaded.draftLocal),
                }
              : { kind: "kept" }
        }
        onRetake={retake}
        className="lg:col-span-2 lg:row-start-1"
      />
      <RoadmapOverview
        plan={plan}
        steps={steps}
        schedule={when}
        className="lg:col-start-1 lg:row-start-2"
      />
      <aside className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:self-stretch">
        <StickyColumn className="space-y-6">
          <PlanSummary
            plan={plan}
            schedule={when}
            maintenanceKcal={facts?.maintenanceKcal ?? null}
            startedAt={state.startedAt}
            nearby={nearbyFor(state.answers)}
          />
          <RoadmapHistory
            steps={steps}
            startedAt={state.startedAt}
            history={state.history}
          />
        </StickyColumn>
      </aside>
      <div className="min-w-0 lg:col-start-1 lg:row-start-3">
        <RoadmapTimeline
          steps={steps}
          docTitles={docTitles}
          onToggle={toggle}
          onRetake={retake}
        />
      </div>
    </div>
  );
};
