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
  SearchIcon,
} from "@/components/icons";
import { Rise, TAB_POP, useBeat } from "@/components/marketing/tour/live";
import {
  MockCard,
  MockIconBox,
  MockIconButton,
  MockSection,
  MockSegmented,
  MockTile,
} from "@/components/marketing/tour/mock-ui";
import { PhoneChrome } from "@/components/marketing/tour/PhoneChrome";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/**
 * Guides & tools' loop, 7.5 s in all (the download phone's dwell per tab):
 * 0. The Guides shelf at rest: the quick answers, the knowledge check and the
 *    roadmap, then the first guides. The seam, so everything snaps here, and
 *    the still frame (paused, off screen, server-rendered): nothing swelled.
 * 1. A tap on Tools; 2. the calculators come in by metri.info's groups,
 *    a row at a time.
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
  key: TranslationKey;
  icon: ComponentType<IconProps>;
  /** The tile beat 4 presses. */
  pressed?: boolean;
};

/** The calculators in metri.info's three groups and order (the app's
 * `TOOL_GROUPS`), the exercise library leading Training. */
const GROUPS: { key: TranslationKey; anchor: string; tools: Tool[] }[] = [
  {
    key: "tour.mock.guides.groupEnergy",
    anchor: "energy",
    tools: [
      { key: "tour.mock.guides.tool.tdee", icon: FlameIcon },
      { key: "tour.mock.guides.tool.macros", icon: FlameIcon },
      { key: "tour.mock.guides.tool.deficit", icon: FlameIcon },
      { key: "tour.mock.guides.tool.protein", icon: FlameIcon },
      { key: "tour.mock.guides.tool.water", icon: ActivityIcon },
      { key: "tour.mock.guides.tool.calsburned", icon: FlameIcon },
    ],
  },
  {
    key: "tour.mock.guides.groupBody",
    anchor: "body",
    tools: [
      { key: "tour.mock.guides.tool.bodyfat", icon: ActivityIcon },
      { key: "tour.mock.guides.tool.bmi", icon: ActivityIcon },
      { key: "tour.mock.guides.tool.idealweight", icon: ActivityIcon },
      { key: "tour.mock.guides.tool.ffmi", icon: ActivityIcon },
      { key: "tour.mock.guides.tool.leanmass", icon: ActivityIcon },
      { key: "tour.mock.guides.tool.whtr", icon: ActivityIcon },
    ],
  },
  {
    key: "tour.mock.guides.groupTraining",
    anchor: "training",
    tools: [
      { key: "tour.mock.guides.tool.library", icon: DumbbellIcon },
      { key: "tour.mock.guides.tool.onerm", icon: DumbbellIcon, pressed: true },
      { key: "tour.mock.guides.tool.plates", icon: DumbbellIcon },
      { key: "tour.mock.guides.tool.wilks", icon: DumbbellIcon },
      { key: "tour.mock.guides.tool.heartrate", icon: ActivityIcon },
      { key: "tour.mock.guides.tool.lbkg", icon: DumbbellIcon },
    ],
  },
];

/** The first guides under Getting started, as metri.info's docs index lists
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

/** One way out to metri.info (the knowledge check card's `WebLink`). */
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
      <span className="mt-0.5 line-clamp-2 block text-[10px] leading-[13px] text-ink-400">
        {body}
      </span>
    </span>
    <ExternalLinkIcon size={13} className="shrink-0 text-brand" />
  </div>
);

/** The Guides shelf: the quick answers, the ways out to metri.info, then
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
            <span className="mt-0.5 line-clamp-2 block text-[10px] leading-[13px] text-ink-400">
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
          <div className="h-px bg-ink-700" />
          <WebLink
            icon={MapIcon}
            title={t("tour.mock.guides.roadmapTitle")}
            body={t("tour.mock.guides.roadmapBody")}
            instant={instant}
          />
          <p className="pb-1.5 text-[8.5px] leading-[11px] text-ink-500">
            {t("tour.mock.guides.web")}
          </p>
        </MockCard>
      </Rise>
      <Rise order={2}>
        <MockSection label={t("tour.mock.guides.catStart")} />
        <MockCard className="px-3.5 py-0">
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
                <span className="mt-0.5 block truncate text-[10px] leading-[13px] text-ink-400">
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

/** The Tools shelf: the calculators in metri.info's groups of cards. */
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
            />
          </Rise>
          <div className="grid grid-cols-2 gap-2">
            {group.tools.map((tool, i) => (
              <Rise key={tool.key} order={g * 4 + 1 + Math.floor(i / 2)}>
                <MockTile
                  icon={tool.icon}
                  title={t(tool.key)}
                  pressed={pressing && !!tool.pressed}
                />
              </Rise>
            ))}
          </div>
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
          <div className="flex min-h-[32px] items-center rounded-[6px] border border-ink-500 bg-ink-900 px-3">
            <SearchIcon size={13} className="mr-2 shrink-0 text-ink-400" />
            <span className="truncate text-[11px] leading-[14px] text-ink-400">
              {t("tour.mock.guides.search")}
            </span>
          </div>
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
