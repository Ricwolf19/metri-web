import type { AppStatus } from "@/lib/site";

/**
 * The social plan `/admin/social` reads: where Metri posts, in what order to
 * set the channels up, and what to do around the app's launch (a post's
 * words are `compose.ts`'s). Edited here, like `appDistribution` in
 * `lib/site.ts`: claim a handle and its `profile` turns into a link on the
 * page.
 */

export type SocialChannel = {
  id: "instagram" | "tiktok" | "youtube" | "facebook" | "whatsapp" | "reddit";
  name: string;
  /** Set-up order: 1 first. */
  priority: 1 | 2 | 3;
  /** Who it reaches and why Metri is there. */
  why: string;
  /** What to post there. */
  formats: string;
  cadence: string;
  /** The profile's URL once the handle is claimed; null until then. */
  profile: string | null;
};

/*
 * Reach, as of 2025: Pew Research Center, "Americans' Social Media Use 2025"
 * (YouTube 84 % of US adults, Facebook 71 %, Instagram about half, TikTok and
 * Instagram still growing), and DataReportal's Digital 2025 Mexico (93 million
 * social media users; WhatsApp and Facebook reach about nine in ten of them,
 * Instagram and TikTok about eight in ten). The vertical clips carry over:
 * one 20–40 s video serves Reels, TikTok and Shorts.
 */
export const SOCIAL_CHANNELS: readonly SocialChannel[] = [
  {
    id: "instagram",
    name: "Instagram",
    priority: 1,
    why: "Half of US adults and most of Mexico's social media users; fitness discovery runs on Reels.",
    formats:
      "Reels with one tip each, carousels built from a guide's sections, Stories for releases.",
    cadence: "3 Reels and 2 carousels a week",
    profile: null,
  },
  {
    id: "tiktok",
    name: "TikTok",
    priority: 1,
    why: "Still growing, young, and searched like a search engine for how-to fitness questions.",
    formats:
      "The same vertical clips: myth vs evidence, a lift's common mistakes from the exercise library.",
    cadence: "4 to 5 clips a week",
    profile: null,
  },
  {
    id: "youtube",
    name: "YouTube",
    priority: 1,
    why: "The widest reach (84 % of US adults), and a video keeps finding people through search for years.",
    formats:
      "Shorts from the same clips; then a long walkthrough of a guide or the app each month.",
    cadence: "3 Shorts a week, 1 long video a month",
    profile: null,
  },
  {
    id: "facebook",
    name: "Facebook",
    priority: 2,
    why: "Seven in ten US adults and nine in ten Mexican users, older on average: the people strength training helps most.",
    formats:
      "Reels cross-posted from Instagram, release posts, a guide link with its key number.",
    cadence: "Cross-post, plus 1 post of its own a week",
    profile: null,
  },
  {
    id: "whatsapp",
    name: "WhatsApp Channel",
    priority: 2,
    why: "The most used app in Mexico: a one-way channel for releases and the guide of the week.",
    formats: "Release notes, one guide a week, the launch.",
    cadence: "1 message a week",
    profile: null,
  },
  {
    id: "reddit",
    name: "Reddit",
    priority: 3,
    why: "Where lifters argue about evidence; each subreddit has its own self-promotion rules.",
    formats:
      "One launch post where the rules allow it, answers that cite a guide.",
    cadence: "At launch, then when an answer helps",
    profile: null,
  },
];

export type LaunchPhase = "before" | "launch" | "after";

export const LAUNCH_PHASES: { id: LaunchPhase; title: string }[] = [
  { id: "before", title: "Before the launch" },
  { id: "launch", title: "Launch day" },
  { id: "after", title: "The weeks after" },
];

export const LAUNCH_CHECKLIST: Record<LaunchPhase, readonly string[]> = {
  before: [
    "Claim the same handle on every channel and fill in its profile above.",
    "Put metrifitness.com and the Download page in every bio.",
    "Queue nine posts per channel, so a first visit lands on a full grid.",
    "Cut a 30 s tour of the app's four tabs for Reels, TikTok and Shorts.",
  ],
  launch: [
    "Pin a launch post with the store link on every channel.",
    "Send the release email (Admin → App → Releases).",
    "Announce it on the WhatsApp Channel.",
    "Post once in the app subreddits whose rules allow it.",
  ],
  after: [
    "Answer every comment in the first 48 hours.",
    "Turn the questions people ask into guide sections or FAQ entries.",
    "Watch social referrals in Admin → Analytics → Traffic.",
  ],
};

/** Where the launch stands: the app in development or beta is still before
 * it; once `appDistribution.status` reads "live", it's launch day until the
 * operator moves on. */
export const launchPhase = (status: AppStatus): LaunchPhase =>
  status === "live" ? "launch" : "before";
