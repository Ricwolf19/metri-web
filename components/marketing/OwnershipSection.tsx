"use client";

import Link from "next/link";

import {
  ActivityIcon,
  ArrowRightIcon,
  ChatIcon,
  CheckIcon,
  CloudSyncIcon,
  CodeIcon,
  DownloadIcon,
  type IconProps,
  MailIcon,
  ProfileIcon,
  SmartphoneIcon,
  TimerIcon,
  WifiOffIcon,
  ZapIcon,
} from "@/components/icons";
import { PlansNote } from "@/components/marketing/PlansNote";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionHeading } from "@/components/shared/Section";
import { SyncPausedNote } from "@/components/shared/SyncPausedNote";
import { buttonVariants } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { routePath } from "@/lib/i18n/routes";
import { mobileAppRepo } from "@/lib/site";
import { cn } from "@/lib/utils";

type Icon = React.ComponentType<IconProps>;

/** The ownership promise, a line each. */
const OWN: { icon: Icon; key: TranslationKey }[] = [
  { icon: WifiOffIcon, key: "plans.own1" },
  { icon: DownloadIcon, key: "plans.own2" },
  { icon: CodeIcon, key: "plans.own3" },
];

/** The two free ways to use Metri, as the app's Plan screen names them. */
const FREE: {
  icon: Icon;
  name: TranslationKey;
  price: TranslationKey;
  tagline: TranslationKey;
  /** The two lines from its full feature list worth a first visit. */
  perks: [TranslationKey, TranslationKey];
  badge?: TranslationKey;
}[] = [
  {
    icon: SmartphoneIcon,
    name: "plans.local.name",
    price: "plans.local.price",
    tagline: "plans.local.tagline",
    perks: ["plans.local.f1", "plans.local.f2"],
  },
  {
    icon: ProfileIcon,
    name: "plans.free.name",
    price: "plans.free.price",
    tagline: "plans.free.tagline",
    perks: ["plans.free.f2", "plans.free.f3"],
    badge: "plans.free.badge",
  },
];

/**
 * What Premium will add. The first three are built and wait on sync (paused,
 * `SyncPausedNote` below says so); the rest are planned, and say it.
 */
const PREMIUM: {
  icon: Icon;
  title: TranslationKey;
  body: TranslationKey;
  planned?: true;
}[] = [
  {
    icon: CloudSyncIcon,
    title: "own.premium.sync",
    body: "own.premium.syncBody",
  },
  { icon: ActivityIcon, title: "own.premium.web", body: "own.premium.webBody" },
  {
    icon: MailIcon,
    title: "own.premium.report",
    body: "own.premium.reportBody",
  },
  {
    icon: ZapIcon,
    title: "own.premium.ideas",
    body: "own.premium.ideasBody",
    planned: true,
  },
  {
    icon: ChatIcon,
    title: "own.premium.answers",
    body: "own.premium.answersBody",
    planned: true,
  },
  {
    icon: TimerIcon,
    title: "own.premium.apps",
    body: "own.premium.appsBody",
    planned: true,
  },
];

const TAG =
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide uppercase";

const IconBox = ({ icon: Icon, brand }: { icon: Icon; brand?: boolean }) => (
  <span
    className={cn(
      "flex h-10 w-10 shrink-0 items-center justify-center rounded-field",
      brand
        ? "border border-brand/30 bg-brand/10 text-brand"
        : "bg-ink-700 text-accent",
    )}
  >
    <Icon size={18} />
  </span>
);

/**
 * The landing's close: Metri is free to use and yours to keep (offline,
 * exportable, open source), then two cards. The free one holds Local and the
 * free account (as the app's Plan screen names them) and the two ways to
 * start; Premium, a work in progress (a dashed card and a label, never a
 * link), lists what it will add, each planned perk marked so. The full
 * comparison is the About page's `#plans` (`PlansSection`).
 */
export const OwnershipSection = () => {
  const { t, locale } = useI18n();

  return (
    <Section id="free">
      <SectionHeading
        eyebrow={t("own.eyebrow")}
        title={t("own.title")}
        highlight={t("own.highlight")}
        subtitle={t("own.subtitle")}
      />

      <Reveal className="mt-10">
        <ul className="mx-auto flex w-fit max-w-3xl flex-col gap-x-6 gap-y-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center">
          {OWN.map(({ icon: Icon, key }) => (
            <li
              key={key}
              className="flex items-center gap-2.5 font-semibold text-ink-100"
            >
              <Icon size={18} className="shrink-0 text-brand" />
              {t(key)}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal className="mt-10 grid items-stretch gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="relative flex flex-col overflow-hidden rounded-card border border-brand/40 bg-ink-800 p-6 ring-1 ring-brand/15 sm:p-7">
          <div
            aria-hidden
            className="glow-brand pointer-events-none absolute inset-x-0 top-0 h-24"
          />
          <p className="relative font-mono text-xs font-medium tracking-[0.14em] text-brand uppercase">
            {t("own.freeKicker")}
          </p>
          <ul className="relative mt-2 divide-y divide-ink-700">
            {FREE.map(({ icon, name, price, tagline, perks, badge }) => (
              <li key={name} className="py-5">
                <div className="flex items-center gap-3.5">
                  <IconBox icon={icon} brand={Boolean(badge)} />
                  <p className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-lg font-semibold text-ink-50">
                    {t(name)}
                    {badge && (
                      <span className={cn(TAG, "bg-brand text-brand-contrast")}>
                        {t(badge)}
                      </span>
                    )}
                  </p>
                  <span className="shrink-0 font-mono text-lg font-bold text-ink-50">
                    {t(price)}
                  </span>
                </div>
                {/* Under the name from sm (past the icon); the full width on a phone. */}
                <div className="mt-2 sm:pl-[3.375rem]">
                  <p className="text-base text-pretty text-ink-400 sm:text-sm">
                    {t(tagline)}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {perks.map((key) => (
                      <li
                        key={key}
                        className="flex items-start gap-2 text-base text-ink-200 sm:text-sm"
                      >
                        <CheckIcon
                          size={16}
                          className="mt-0.5 shrink-0 text-brand"
                        />
                        {t(key)}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
          <div className="relative mt-auto grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-1">
            <Link
              href={routePath("download", locale)}
              className={buttonVariants({ variant: "brand", size: "lg" })}
            >
              <DownloadIcon size={16} />
              {t("hero.ctaDownload")}
            </Link>
            <Link
              href={routePath("signUp", locale)}
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              <ProfileIcon size={16} />
              {t("plans.ctaCreate")}
            </Link>
          </div>
        </div>

        {/* Still being built: an outline that isn't finished either. */}
        <div className="flex flex-col rounded-card border border-dashed border-ink-500 bg-ink-850 p-6 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <IconBox icon={CloudSyncIcon} />
              <div>
                <h3 className="text-lg font-semibold text-ink-50">
                  {t("plans.premium.name")}
                </h3>
                <p className="font-mono text-sm font-bold text-ink-300">
                  {t("plans.premium.price")}
                </p>
              </div>
            </div>
            <span
              className={cn(
                TAG,
                "border border-ink-500/50 bg-ink-700 px-2.5 py-1 text-ink-300",
              )}
            >
              {t("plans.premium.badge")}
            </span>
          </div>

          <p className="mt-6 font-mono text-xs font-medium tracking-[0.14em] text-ink-400 uppercase">
            {t("own.premium.kicker")}
          </p>
          <ul className="mt-4 grid flex-1 content-start gap-x-8 gap-y-5 sm:grid-cols-2">
            {PREMIUM.map(({ icon: Icon, title, body, planned }) => (
              <li key={title} className="flex gap-3">
                <Icon size={18} className="mt-0.5 shrink-0 text-accent" />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-ink-100">
                    {t(title)}
                    {planned && (
                      <span
                        className={cn(
                          TAG,
                          "border border-ink-600 text-ink-400",
                        )}
                      >
                        {t("own.premium.planned")}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-base text-pretty text-ink-400 sm:text-sm">
                    {t(body)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-7 space-y-2 border-t border-ink-700 pt-5">
            <SyncPausedNote
              label={t("sync.paused")}
              className="text-base sm:text-sm"
            />
            <PlansNote short className="max-w-none text-left" />
          </div>
        </div>
      </Reveal>

      <Reveal
        delay={0.1}
        className="mt-8 flex flex-col items-center gap-x-8 gap-y-3 sm:flex-row sm:justify-center"
      >
        <Link
          href={`${routePath("about", locale)}#plans`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
        >
          {t("own.compare")}
          <ArrowRightIcon size={14} />
        </Link>
        <a
          href={mobileAppRepo}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
        >
          {t("plans.repo")}
          <ArrowRightIcon size={14} />
        </a>
      </Reveal>
    </Section>
  );
};
