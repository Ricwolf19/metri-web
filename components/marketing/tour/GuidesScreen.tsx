"use client";

import type { ComponentType } from "react";

import {
  ActivityIcon,
  BookIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  DumbbellIcon,
  ExternalLinkIcon,
  FlameIcon,
  HelpIcon,
  type IconProps,
  ListIcon,
  MapIcon,
} from "@/components/icons";
import { Rise, TAB_POP, useBeat } from "@/components/marketing/tour/live";
import {
  MockCard,
  MockDivider,
  MockIconBox,
  MockIconButton,
  MockSearchField,
  MockSection,
  MockSegmented,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { PhoneChrome } from "@/components/marketing/tour/PhoneChrome";
import type { AppCalc } from "@/lib/calculators/groups";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/**
 * Guides & tools' loop, 7.5 s in all (the download phone's dwell per tab):
 * 0. The Guides shelf at rest: the quick answers, the knowledge check and the
 *    roadmap, then the first guides. The seam, so everything snaps here, and
 *    the still frame (paused, off screen, server-rendered): nothing swelled.
 * 1. A tap on Tools; 2. the calculators come in by metrifitness.com's groups,
 *    a card a line, each saying what it works out.
 * 3. The list glides on to the Training group, the exercise library first.
 * 4. A tap on the 1RM calculator.
 * 5. A tap on Guides; 6. the guides shelf comes back in.
 * 7. Settled: the knowledge check's box swells once and a read guide's check
 *    pops, then the loop goes back to the seam.
 */
const BEATS = [900, 450, 1300, 1000, 600, 450, 1000, 1800];

const TAP_TOOLS = 1;
const TRAINING = 3;
const TAP_TOOL = 4;
const TAP_GUIDES = 5;
const SETTLED = 7;

type Tool = {
  /** The tool's id under `tour.mock.guides.tool.*`: its name, and what it
   * works out under `<id>Body`. */
  id: ToolId;
  icon: ComponentType<IconProps>;
  /** The card beat 4 presses. */
  pressed?: boolean;
};

/** A calculator the app has, or the app's exercise library leading Training. */
type ToolId = AppCalc | "library";

/** The calculators in metrifitness.com's three groups and order (the app's
 * `TOOL_GROUPS`), each group named and said in a line, the exercise library
 * leading Training. */
const GROUPS: {
  key: TranslationKey;
  hint: TranslationKey;
  anchor: string;
  tools: Tool[];
}[] = [
  {
    key: "tour.mock.guides.groupEnergy",
    hint: "tour.mock.guides.groupEnergyHint",
    anchor: "energy",
    tools: [
      { id: "tdee", icon: FlameIcon },
      { id: "macros", icon: FlameIcon },
      { id: "deficit", icon: FlameIcon },
      { id: "protein", icon: FlameIcon },
      { id: "water", icon: ActivityIcon },
      { id: "calsburned", icon: FlameIcon },
    ],
  },
  {
    key: "tour.mock.guides.groupBody",
    hint: "tour.mock.guides.groupBodyHint",
    anchor: "body",
    tools: [
      { id: "bodyfat", icon: ActivityIcon },
      { id: "bmi", icon: ActivityIcon },
      { id: "idealweight", icon: ActivityIcon },
      { id: "ffmi", icon: ActivityIcon },
      { id: "leanmass", icon: ActivityIcon },
      { id: "whtr", icon: ActivityIcon },
    ],
  },
  {
    key: "tour.mock.guides.groupTraining",
    hint: "tour.mock.guides.groupTrainingHint",
    anchor: "training",
    tools: [
      { id: "library", icon: DumbbellIcon },
      { id: "onerm", icon: DumbbellIcon, pressed: true },
      { id: "plates", icon: DumbbellIcon },
      { id: "wilks", icon: DumbbellIcon },
      { id: "heartrate", icon: ActivityIcon },
      { id: "lbkg", icon: DumbbellIcon },
    ],
  },
];

/** The first guides under Getting started, as metrifitness.com's docs index lists
 * them; the first was read to its end. */
const DOCS: { title: TranslationKey; body: TranslationKey; read?: boolean }[] =
  [
    {
      title: "tour.mock.guides.doc1Title",
      body: "tour.mock.guides.doc1Body",
      read: true,
    },
    { title: "tour.mock.guides.doc2Title", body: "tour.mock.guides.doc2Body" },
    { title: "tour.mock.guides.doc3Title", body: "tour.mock.guides.doc3Body" },
    { title: "tour.mock.guides.doc4Title", body: "tour.mock.guides.doc4Body" },
  ];

/** One way out to metrifitness.com (the knowledge check card's `WebLink`). */
const WebLink = ({
  icon: Icon,
  title,
  body,
  pulse = false,
  instant,
}: {
  icon: ComponentType<IconProps>;
  title: string;
  body: string;
  pulse?: boolean;
  instant: boolean;
}) => (
  <div className="flex items-center py-2">
    <MockIconBox
      tone="solid"
      className={cn(
        "mr-3",
        !instant && "transition-[scale] duration-300 ease-out",
        pulse && "scale-[1.12]",
      )}
    >
      <Icon size={14} />
    </MockIconBox>
    <span className="min-w-0 flex-1 pr-1.5">
      <span className="block text-[11px] leading-[14px] font-semibold text-ink-50">
        {title}
      </span>
      <span className="mt-0.5 line-clamp-2 block text-[10px] leading-[13px] text-ink-300">
        {body}
      </span>
    </span>
    <ExternalLinkIcon size={13} className="shrink-0 text-brand" />
  </div>
);

/** The Guides shelf: the quick answers, the ways out to metrifitness.com, then
 * Getting started's guides as one card, a slice each. */
const GuidesShelf = ({
  settled,
  instant,
}: {
  settled: boolean;
  instant: boolean;
}) => {
  const t = useT();
  return (
    <>
      <Rise order={0} className="mt-3">
        <MockCard className="flex items-center">
          <MockIconBox className="mr-3">
            <HelpIcon size={14} />
          </MockIconBox>
          <span className="min-w-0 flex-1 pr-1.5">
            <span className="block text-[11px] leading-[14px] font-semibold text-ink-50">
              {t("tour.mock.guides.faqTitle")}
            </span>
            <span className="mt-0.5 line-clamp-2 block text-[10px] leading-[13px] text-ink-300">
              {t("tour.mock.guides.faqBody")}
            </span>
          </span>
          <ChevronRightIcon
            size={13}
            className={cn(
              "shrink-0 text-ink-400",
              !instant && "transition-transform duration-300 ease-out",
              settled && "translate-x-0.5",
            )}
          />
        </MockCard>
      </Rise>
      <Rise order={1} className="mt-2">
        <MockCard className="py-1">
          <WebLink
            icon={BookIcon}
            title={t("tour.mock.guides.quizTitle")}
            body={t("tour.mock.guides.quizBody")}
            pulse={settled}
            instant={instant}
          />
          <MockDivider />
          <WebLink
            icon={MapIcon}
            title={t("tour.mock.guides.roadmapTitle")}
            body={t("tour.mock.guides.roadmapBody")}
            instant={instant}
          />
          <p className="pb-1.5 text-[8.5px] leading-[11px] text-ink-400">
            {t("tour.mock.guides.web")}
          </p>
        </MockCard>
      </Rise>
      <Rise order={2}>
        <MockSection label={t("tour.mock.guides.catStart")} />
        {/* Slices of one card (`cardSlice`): a sliver of room at its ends. */}
        <MockCard className="px-3.5 py-0.5">
          {DOCS.map((doc, i) => (
            <div
              key={doc.title}
              className={cn(
                "flex items-center gap-2 py-2.5",
                i > 0 && "border-t border-ink-700",
              )}
            >
              <span className="min-w-0 flex-1">
                {/* The title wraps, as the app's `DocRow`; only the
                    description keeps to one line. */}
                <span className="block text-[12px] leading-[16px] font-semibold text-ink-50">
                  {t(doc.title)}
                </span>
                <span className="mt-0.5 block truncate text-[10px] leading-[13px] text-ink-300">
                  {t(doc.body)}
                </span>
              </span>
              {doc.read ? (
                <span className="flex shrink-0 flex-col items-center text-brand">
                  <CheckCircleIcon
                    size={14}
                    className={cn(settled && TAB_POP)}
                  />
                  <span className="mt-px font-mono text-[7px] leading-[9px] text-ink-400 uppercase">
                    {t("tour.mock.guides.read")}
                  </span>
                </span>
              ) : (
                <ChevronRightIcon size={13} className="shrink-0 text-ink-400" />
              )}
            </div>
          ))}
        </MockCard>
      </Rise>
    </>
  );
};

/** One tool (`ToolCard`), as metrifitness.com's tools index draws it: its glyph
 * in a square, its name and what it works out, a card a line so both wrap.
 * `pressed` draws the tap: the ripple's tint, a press and the finger. */
const ToolCard = ({ tool, pressed }: { tool: Tool; pressed: boolean }) => {
  const t = useT();
  const Icon = tool.icon;
  return (
    <div
      className={cn(
        "relative mb-2 flex items-center gap-2.5 overflow-hidden rounded-[7px] border border-ink-600 p-3 transition-[scale,background-color] duration-[110ms] ease-out",
        pressed ? "scale-[0.985] bg-ink-700" : "bg-ink-800",
      )}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center self-start rounded-[6px] bg-ink-700 text-brand">
        <Icon size={14} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] leading-[15px] font-semibold text-ink-50">
          {t(`tour.mock.guides.tool.${tool.id}`)}
        </span>
        <span className="mt-0.5 block text-[10px] leading-[13px] text-ink-300">
          {t(`tour.mock.guides.tool.${tool.id}Body`)}
        </span>
      </span>
      <ChevronRightIcon size={13} className="shrink-0 text-ink-400" />
      {pressed && <MockTap />}
    </div>
  );
};

/** The Tools shelf: the calculators in metrifitness.com's groups, each named and
 * said in a line, a card a tool. */
const ToolsShelf = ({ pressing }: { pressing: boolean }) => {
  const t = useT();
  return (
    <>
      {GROUPS.map((group, g) => (
        <div key={group.key} data-anchor={group.anchor}>
          <Rise order={g * 4}>
            <MockSection
              className={g === 0 ? "mt-3" : undefined}
              label={t(group.key)}
              hint={t(group.hint)}
            />
          </Rise>
          {group.tools.map((tool, i) => (
            <Rise key={tool.id} order={g * 4 + 1 + Math.min(i, 2)}>
              <ToolCard tool={tool} pressed={pressing && !!tool.pressed} />
            </Rise>
          ))}
        </div>
      ))}
    </>
  );
};

/** Guides & tools: the nested screen the book in every tab's header opens
 * (the app's `/explore`). No tab bar: a top bar with back and the browse
 * glyph, the search and the Guides / Tools split fixed under it, and the
 * shelf scrolling beneath. */
export const GuidesScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS, 0);
  const instant = beat === 0;
  const tools = beat > TAP_TOOLS && beat <= TAP_GUIDES;

  return (
    <PhoneChrome
      bar={{
        title: t("tour.guides.label"),
        actions: (
          <MockIconButton className="text-ink-100">
            <ListIcon size={13} />
          </MockIconButton>
        ),
      }}
      pinned={
        <div className="shrink-0 px-3.5 pt-1">
          <MockSearchField placeholder={t("tour.mock.guides.search")} />
          <MockSegmented
            className="mt-2"
            options={[
              t("tour.mock.guides.guides"),
              t("tour.mock.guides.tools"),
            ]}
            value={tools ? 1 : 0}
            tap={beat === TAP_TOOLS ? 1 : beat === TAP_GUIDES ? 0 : null}
            instant={instant}
          />
        </div>
      }
      scroll={tools && beat >= TRAINING ? { to: "training" } : null}
      instant={instant || beat === TAP_GUIDES + 1}
    >
      {tools ? (
        <ToolsShelf pressing={beat === TAP_TOOL} />
      ) : (
        <GuidesShelf settled={beat === SETTLED} instant={instant} />
      )}
    </PhoneChrome>
  );
};
