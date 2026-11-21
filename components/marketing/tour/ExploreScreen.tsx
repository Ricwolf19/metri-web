"use client";

import type { ComponentType } from "react";

import {
  BookIcon,
  DumbbellIcon,
  ExternalLinkIcon,
  FlameIcon,
  type IconProps,
  SearchIcon,
} from "@/components/icons";
import { Rise, useBeat } from "@/components/marketing/tour/live";
import {
  MockCard,
  MockIconBox,
  MockTap,
  MockTile,
} from "@/components/marketing/tour/mock-ui";
import { PhoneChrome } from "@/components/marketing/tour/PhoneChrome";
import { useT } from "@/lib/i18n";
import type { TFunction } from "@/lib/i18n/config";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/**
 * Explore's loop, 7.2 s in all (the download phone's dwell per tab):
 * 0. The tab at rest: search, the knowledge check, the topic sections. The
 *    seam, so everything snaps here.
 * 1. A tap on the search field: it takes focus.
 * 2. "1": the sections give way to every match, the tiles rising in turn.
 * 3. "1r": the matches narrow to four.
 * 4. "1rm", held.
 * 5. A tap on the 1RM calculator.
 * 6. The field clears: the knowledge check and the sections rise back.
 * 7. The knowledge check's lime box pulses once.
 * 8. Settled: the still frame, the same screen as the seam.
 */
const BEATS = [800, 450, 550, 400, 1000, 600, 1000, 600, 1800];
/** What the field holds on each beat. The query reads the same in both
 * languages, and so do the app's matches for it. */
const QUERY = ["", "", "1", "1r", "1rm", "1rm", "", "", ""];

/** A `GridTile`: tools get a lime-tinted icon, guides (`doc`) a grey one. A
 * title is a key, or a name both languages share. */
type Tile = {
  id: string;
  icon: ComponentType<IconProps>;
  doc?: boolean;
} & ({ key: TranslationKey } | { text: string });

const guide = (id: string, key: TranslationKey): Tile => ({
  id,
  icon: BookIcon,
  doc: true,
  key,
});

const ONE_RM: Tile = { id: "onerm", icon: DumbbellIcon, text: "1RM" };
const OVERLOAD = guide("overload", "tour.mock.guideOverload");
const TEST_MAX = guide("test-max", "tour.mock.explore.guideTestMax");
const GUIDE_1RM = guide("guide-1rm", "tour.mock.explore.guide1rm");

/** The app's `TOPICS`, in its order: the exercise library and the
 * calculators first, then the topic's guides. Nutrition & energy is cut
 * after its first row of tools; nothing below it is ever in view. */
const TOPICS: { key: TranslationKey; tiles: Tile[] }[] = [
  {
    key: "tour.mock.explore.training",
    tiles: [
      {
        id: "library",
        icon: DumbbellIcon,
        key: "tour.mock.explore.exercises",
      },
      ONE_RM,
      { id: "plates", icon: DumbbellIcon, key: "tour.mock.explore.plate" },
      { id: "wilks", icon: DumbbellIcon, key: "tour.mock.explore.wilks" },
      OVERLOAD,
      guide("intensity", "tour.mock.explore.guideIntensity"),
      guide("volume", "tour.mock.explore.guideVolume"),
      guide("technique", "tour.mock.explore.guideTechnique"),
      guide("program", "tour.mock.explore.guideProgram"),
      TEST_MAX,
    ],
  },
  {
    key: "tour.mock.explore.nutrition",
    tiles: [
      { id: "tdee", icon: FlameIcon, text: "TDEE" },
      { id: "macros", icon: FlameIcon, key: "tour.mock.explore.macro" },
      { id: "protein", icon: FlameIcon, key: "tour.mock.explore.protein" },
      { id: "deficit", icon: FlameIcon, key: "tour.mock.explore.deficit" },
    ],
  },
];

/** The app's search, per query: calculators whose title matches first, then
 * guides by score (title, tags, body), as `searchDocs` ranks them. */
const RESULTS: Record<string, Tile[]> = {
  "1": [
    ONE_RM,
    GUIDE_1RM,
    TEST_MAX,
    guide("welcome", "tour.mock.explore.guideWelcome"),
    guide("app", "tour.mock.explore.guideApp"),
    guide("faq", "tour.mock.explore.guideFaq"),
  ],
  "1r": [ONE_RM, GUIDE_1RM, TEST_MAX, OVERLOAD],
  "1rm": [ONE_RM, GUIDE_1RM, TEST_MAX, OVERLOAD],
};

const titleOf = (t: TFunction, tile: Tile): string =>
  "text" in tile ? tile.text : t(tile.key);

/** The search `Input`: magnifier, placeholder, and a lime caret while it
 * has focus; `tapping` draws the tap that focuses it. */
const SearchField = ({
  query,
  focused,
  tapping,
  instant,
}: {
  query: string;
  focused: boolean;
  tapping: boolean;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const t = useT();
  const caret = focused && (
    <span className="mx-px h-[13px] w-px shrink-0 bg-brand" />
  );
  return (
    <div
      className={cn(
        "relative flex min-h-8 items-center rounded-[6px] border bg-ink-900 px-3",
        focused ? "border-brand/60" : "border-ink-500",
        !instant && "transition-colors duration-200",
      )}
    >
      <SearchIcon size={13} className="mr-2 shrink-0 text-ink-400" />
      <span
        className={cn(
          "flex min-w-0 flex-1 items-center text-[11px] leading-[14px]",
          query ? "text-ink-50" : "text-ink-400",
        )}
      >
        {!query && caret}
        <span className="truncate">
          {query || t("tour.mock.explore.search")}
        </span>
        {query && caret}
      </span>
      {tapping && <MockTap />}
    </div>
  );
};

/** Explore's entry to the knowledge check (`KnowledgeCheckCard`), which
 * opens on metri.info; `pulse` swells its lime box for one beat. */
const KnowledgeCheck = ({
  pulse,
  instant,
}: {
  pulse: boolean;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const t = useT();
  return (
    <MockCard className="flex items-center">
      <MockIconBox
        tone="solid"
        className={cn(
          "mr-3",
          !instant && "transition-[scale] duration-300 ease-out",
          pulse && "scale-[1.12]",
        )}
      >
        <BookIcon size={14} />
      </MockIconBox>
      <div className="min-w-0 flex-1 pr-1.5">
        <p className="text-[11px] leading-[14px] font-semibold text-ink-50">
          {t("tour.mock.explore.quizTitle")}
        </p>
        <p className="mt-0.5 line-clamp-2 text-[10px] leading-[13px] text-ink-400">
          {t("tour.mock.explore.quizBody")}
        </p>
        <p className="mt-1 text-[8.5px] leading-[11px] text-ink-500">
          {t("tour.mock.explore.quizWeb")}
        </p>
      </div>
      <ExternalLinkIcon size={13} className="shrink-0 text-brand" />
    </MockCard>
  );
};

/** Explore tab: the search field, then either its matches as a two-column
 * grid or the knowledge check and the topic sections, as the app switches
 * them. */
export const ExploreScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS);
  const instant = beat === 0;
  const query = QUERY[beat];
  const results = query ? RESULTS[query] : null;
  const pressed = beat === 5;

  return (
    <PhoneChrome tab="explore">
      <Rise order={0}>
        <SearchField
          query={query}
          focused={beat >= 1 && beat <= 5}
          tapping={beat === 1}
          instant={instant}
        />
      </Rise>

      {results ? (
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          {results.map((tile, i) => (
            <Rise key={tile.id} order={i}>
              <MockTile
                icon={tile.icon}
                doc={tile.doc}
                title={titleOf(t, tile)}
                pressed={pressed && i === 0}
              />
            </Rise>
          ))}
        </div>
      ) : (
        <>
          <Rise order={1} className="mt-3.5">
            <KnowledgeCheck pulse={beat === 7} instant={instant} />
          </Rise>
          {/* Each topic's header, then its tiles a row at a time (`Rise`
              stops growing the delay after a few, so the rows below the
              fold come in together). */}
          {TOPICS.map((topic, topicIndex) => (
            <div key={topic.key}>
              <Rise order={2 + topicIndex * 4}>
                <p className="mt-5 mb-2 text-[11px] leading-[14px] font-semibold text-ink-100">
                  {t(topic.key)}
                </p>
              </Rise>
              <div className="grid grid-cols-2 gap-2">
                {topic.tiles.map((tile, i) => (
                  <Rise
                    key={tile.id}
                    order={3 + topicIndex * 4 + Math.floor(i / 2)}
                  >
                    <MockTile
                      icon={tile.icon}
                      doc={tile.doc}
                      title={titleOf(t, tile)}
                    />
                  </Rise>
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </PhoneChrome>
  );
};
