import { POPULAR_CALC_IDS } from "@/lib/calculators/popular";
import type { ComponentType } from "react";

import { CALC_ICONS } from "@/components/calculators/calcIcons";
import {
  AppleIcon,
  BookIcon,
  BookmarkIcon,
  CalculatorIcon,
  CompassIcon,
  DownloadIcon,
  DumbbellIcon,
  type IconProps,
  InfoIcon,
  ListIcon,
  MailIcon,
  MedalIcon,
  SmartphoneIcon,
} from "@/components/icons";
import { CALC_GROUPS } from "@/lib/calculators/groups";
import { type DocTitles, FEATURED_DOCS } from "@/lib/docs/featured";
import type { Locale } from "@/lib/i18n/config";
import type { TranslationKey } from "@/lib/i18n/en";
import { type CalcRouteId, routePath } from "@/lib/i18n/routes";
import { mobileAppReleases } from "@/lib/site";

/**
 * The public site menu as data, one model for the desktop bar and the phone
 * drawer: four sections, three of them groups that open (Tools, Learn, App)
 * and the roadmap as a direct link, the free entry point. Tools and Learn
 * share a shape: titled columns, then a closing row of a few quick links and
 * an "all of them" link. Learn's columns are its topics, each opened by its
 * libraries (food with nutrition, exercises and programs with training) before the featured
 * guides; the glossary and the knowledge check are its quick links. No
 * column of "recommended" picks: the most used entries carry `popular`
 * instead, drawn as the same mark everywhere (`PopularMark`): the libraries,
 * the glossary, the knowledge check, and in Tools the landing's live
 * calculators (`POPULAR_CALC_IDS`). Contact sits in App, next to the download and
 * the changelog; About and GitHub live in the footer and the drawer's chips.
 */

/** Each calculator's name per language, read on the server from the
 * calculator content so that module stays out of the client bundle. */
export type ToolNames = Record<Locale, Record<CalcRouteId, string>>;

export type MenuLink = {
  href: string;
  label: string;
  description?: string;
  icon: ComponentType<IconProps>;
  external?: boolean;
  /** One of the most used entries: marked, never moved or set apart. */
  popular?: true;
};

export type MenuSection = {
  id: "tools" | "learn" | "roadmap" | "app";
  label: string;
  icon: ComponentType<IconProps>;
  /** A direct link, no menu. */
  href?: string;
  /** Titled columns of links (Tools, Learn) or one plain list (App). */
  columns: { title?: string; links: MenuLink[] }[];
  /** A few compact links on the closing row, beside `more`. */
  quick?: MenuLink[];
  /** A closing "see everything" link under the columns. */
  more?: Pick<MenuLink, "href" | "label">;
};

type T = (key: TranslationKey) => string;

/** The most used calculators: the ones the landing runs live. */
const POPULAR_CALCS: ReadonlySet<CalcRouteId> = new Set(POPULAR_CALC_IDS);

export const buildSiteNav = (
  t: T,
  locale: Locale,
  toolNames: ToolNames,
  docTitles: DocTitles,
): MenuSection[] => {
  const docs = routePath("docs", locale);
  // The libraries open the topic column they belong to.
  const libraries: Partial<Record<TranslationKey, MenuLink[]>> = {
    "docs.category.nutrition": [
      {
        href: routePath("foods", locale),
        label: t("nav.foods"),
        description: t("nav.foods.desc"),
        icon: AppleIcon,
        popular: true,
      },
    ],
    "docs.category.training": [
      {
        href: routePath("exercises", locale),
        label: t("nav.exercises"),
        description: t("nav.exercises.desc"),
        icon: DumbbellIcon,
        popular: true,
      },
      {
        href: routePath("programs", locale),
        label: t("nav.programs"),
        description: t("nav.programs.desc"),
        icon: ListIcon,
      },
    ],
  };
  return [
    {
      id: "tools",
      label: t("nav.tools"),
      icon: CalculatorIcon,
      columns: CALC_GROUPS.map((group) => ({
        title: t(group.key),
        links: group.calcs.map((id) => ({
          href: routePath(id, locale),
          label: toolNames[locale][id],
          icon: CALC_ICONS[id],
          ...(POPULAR_CALCS.has(id) ? { popular: true as const } : {}),
        })),
      })),
      more: { href: routePath("tools", locale), label: t("nav.allTools") },
    },
    {
      id: "learn",
      label: t("nav.learn"),
      icon: BookIcon,
      columns: FEATURED_DOCS.map((group) => ({
        title: t(group.key),
        links: [
          ...(libraries[group.key] ?? []),
          ...group.docs.map((doc) => ({
            href: `${docs}/${doc.slug}`,
            label: docTitles[locale][doc.slug],
            icon: doc.icon,
          })),
        ],
      })),
      quick: [
        {
          href: `${docs}/glossary`,
          label: t("nav.glossary"),
          description: t("nav.glossary.desc"),
          icon: InfoIcon,
          popular: true,
        },
        {
          href: routePath("quiz", locale),
          label: t("quiz.title"),
          description: t("nav.quiz.desc"),
          icon: MedalIcon,
          popular: true,
        },
      ],
      more: { href: docs, label: t("nav.allDocs") },
    },
    {
      id: "roadmap",
      label: t("nav.roadmap"),
      icon: CompassIcon,
      href: routePath("roadmap", locale),
      columns: [],
    },
    {
      id: "app",
      label: t("nav.app"),
      icon: SmartphoneIcon,
      columns: [
        {
          links: [
            {
              href: routePath("download", locale),
              label: t("nav.download"),
              description: t("nav.download.desc"),
              icon: DownloadIcon,
            },
            {
              href: mobileAppReleases,
              label: t("nav.changelog"),
              description: t("nav.changelog.desc"),
              icon: BookmarkIcon,
              external: true,
            },
            {
              href: routePath("contact", locale),
              label: t("nav.contact"),
              description: t("nav.contact.desc"),
              icon: MailIcon,
            },
          ],
        },
      ],
    },
  ];
};

/** A link is current on its own page and on anything nested under it. */
export const isCurrentLink = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

/** A section is current when its own link or any link inside it is. */
export const isCurrentSection = (pathname: string, section: MenuSection) => {
  if (section.href) return isCurrentLink(pathname, section.href);
  const links: Pick<MenuLink, "href" | "external">[] = [
    ...section.columns.flatMap((c) => c.links),
    ...(section.quick ?? []),
    ...(section.more ? [section.more] : []),
  ];
  return links.some((l) => !l.external && isCurrentLink(pathname, l.href));
};
