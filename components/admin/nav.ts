import {
  DatabaseIcon,
  HomeIcon,
  ShareIcon,
  SmartphoneIcon,
  TrendingUpIcon,
  UsersIcon,
} from "@/components/icons";
import type { SideNavGroup } from "@/components/ui/SideNav";

/**
 * The admin area's map: what each page is called (its header, which renders
 * before any data) and where it sits in the sidebar. One model, so the
 * sidebar, the phone menu, every page header and every loading state say the
 * same thing.
 *
 * Shape: groups ("Monitor", "Manage") hold sections; a section is a page or
 * a set of subsections, shown while the section is current. A new admin
 * feature is a subsection of the section it belongs to (rules for the mobile
 * app would sit under Manage → App, beside Releases), a page entry below and
 * a route; never a placeholder for something that doesn't exist yet.
 */

export type AdminPage = {
  /** Mono kicker over the title: the section, and the source it reads. */
  kicker: string;
  /** The page's h1. */
  title: string;
  description: string;
};

export const ADMIN_PAGES = {
  overview: {
    kicker: "Admin",
    title: "Overview",
    description:
      "One number per source up top, then the first-party series, when the site is used, and the top lists. Each card degrades on its own; drilldowns live under Analytics.",
  },
  behavior: {
    kicker: "Analytics · PostHog",
    title: "Behavior",
    description:
      "What people do on the site: product events, the daily trend, the three funnels that matter and where visits come from. Visitors who declined cookies aren't counted.",
  },
  heatmaps: {
    kicker: "Analytics · PostHog",
    title: "Heatmaps",
    description:
      "Where people click and how far they scroll, drawn over the live page for one device class, then when the whole site is busiest.",
  },
  traffic: {
    kicker: "Analytics · Google Analytics",
    title: "Traffic",
    description:
      "Who arrives and from where: GA4's headline numbers, the daily trend, who is on the site right now and every acquisition breakdown.",
  },
  search: {
    kicker: "Analytics · Search Console",
    title: "Search",
    description:
      "How Google Search sees the site: clicks, impressions and rankings on final data, the queries worth a better title, and whether every sitemap URL is indexed.",
  },
  errors: {
    kicker: "Analytics · Sentry",
    title: "Errors",
    description:
      "What breaks on the website and in the app: error volume per project, the unresolved issues behind it and where they cluster, by release, route and browser on the web and by version, device and crashes in the app.",
  },
  users: {
    kicker: "People",
    title: "Users",
    description:
      "Registered accounts and how real they look: how each signs in, when it joined and was last seen, what it has used, and signals worth a second look (hints, never verdicts). Open one for its sessions, clients and IPs. Grant or revoke Premium per user, or delete an account permanently (cascades to everything it owns).",
  },
  calculations: {
    kicker: "Data",
    title: "Saved calculations",
    description:
      "Every calculator result saved to the database: filter by calculator, owner or date, sort any column, export the page or the whole result set.",
  },
  releases: {
    kicker: "App · GitHub",
    title: "Releases",
    description:
      "Where each mobile app release stands, read live: APK or OTA, its files on GitHub, whether it's stored and served, and how far its email got. Resume email finishes a send the webhook didn't.",
  },
  messages: {
    kicker: "Outreach · Resend",
    title: "Messages",
    description:
      "Email the accounts that want Metri's news: from a template or from scratch, in both languages, now, on a day, every year or some days after sign-up.",
  },
  social: {
    kicker: "Outreach",
    title: "Social",
    description:
      "Turn any guide, calculator or exercise into a post for each channel, in English or Spanish, with its images and an optional AI draft; then the launch checklist and the channels in set-up order.",
  },
} as const satisfies Record<string, AdminPage>;

export type AdminPageId = keyof typeof ADMIN_PAGES;

/** URL params a section's subsections hand to each other: the analytics
 * tabs share one date window; each tab's own controls (heatmap page,
 * device…) mean nothing on the others, so they stay behind. */
export const SECTION_PARAMS: Record<string, readonly string[]> = {
  analytics: ["range", "from", "to"],
};

/** The sidebar, in display order. A section's own `href` is where clicking
 * it lands (its first subsection). Ids are unique across the whole tree. */
export const ADMIN_NAV_GROUPS: SideNavGroup[] = [
  {
    label: "Monitor",
    items: [
      {
        id: "overview",
        href: "/admin",
        label: "Overview",
        icon: HomeIcon,
        exact: true,
      },
      {
        id: "analytics",
        href: "/admin/analytics",
        label: "Analytics",
        icon: TrendingUpIcon,
        items: [
          {
            id: "behavior",
            href: "/admin/analytics",
            label: "Behavior",
            tag: "PostHog",
            exact: true,
          },
          {
            id: "heatmaps",
            href: "/admin/analytics/heatmaps",
            label: "Heatmaps",
            tag: "PostHog",
          },
          {
            id: "traffic",
            href: "/admin/analytics/google",
            label: "Traffic",
            tag: "GA4",
          },
          {
            id: "search",
            href: "/admin/analytics/search",
            label: "Search",
            tag: "GSC",
          },
          {
            id: "errors",
            href: "/admin/analytics/sentry",
            label: "Errors",
            tag: "Sentry",
          },
        ],
      },
    ],
  },
  {
    label: "Manage",
    items: [
      {
        id: "people",
        href: "/admin/users",
        label: "People",
        icon: UsersIcon,
        items: [{ id: "users", href: "/admin/users", label: "Users" }],
      },
      {
        id: "data",
        href: "/admin/calculations",
        label: "Data",
        icon: DatabaseIcon,
        items: [
          {
            id: "calculations",
            href: "/admin/calculations",
            label: "Saved calculations",
          },
        ],
      },
      {
        id: "app",
        href: "/admin/releases",
        label: "App",
        icon: SmartphoneIcon,
        items: [{ id: "releases", href: "/admin/releases", label: "Releases" }],
      },
      {
        id: "outreach",
        href: "/admin/social",
        label: "Outreach",
        icon: ShareIcon,
        items: [
          { id: "social", href: "/admin/social", label: "Social" },
          { id: "messages", href: "/admin/messages", label: "Messages" },
        ],
      },
    ],
  },
];
