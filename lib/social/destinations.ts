import { isOneOf } from "@/lib/utils";

/**
 * Every place `/admin/social` composes a post for: what the platform allows
 * and how a post gets out of here. The six set-up channels of `plan.ts` come
 * first; X, Threads and LinkedIn are share-only (no account to set up yet).
 * Nothing posts by itself: a person reads the post, then copies it, shares it
 * or uploads it by hand. Change a limit with its source and date below.
 *
 * Checked 2026-12-10:
 * - Instagram: 2,200-character captions; at most 5 hashtags on a post or Reel
 *   since Dec 2025 (Mosseri; Social Media Today, Business Today). Caption
 *   links aren't clickable.
 * - TikTok: 2,200 through its API and the schedulers (the app takes up to
 *   4,000), so 2,200 fits both. Caption links aren't clickable.
 * - YouTube: title 100, description 5,000 (YouTube Help 57404, 12948449);
 *   links in Shorts descriptions aren't clickable since Aug 2023 (YouTube
 *   Help 13748639).
 * - Facebook: 63,206 (the long-standing figure; Meta prints none today).
 * - X: 280, every link counted as 23 (t.co); intent `x.com/intent/tweet`
 *   (docs.x.com, Web Intent).
 * - Threads: 500 (about.fb.com, Sept 2025), one topic tag; intent
 *   `threads.com/intent/post` (developers.facebook.com, Threads Web Intents).
 * - LinkedIn: 3,000; its share link takes only `url`.
 * - Reddit: titles to 300; `reddit.com/submit?url=&title=` prefills a link
 *   post.
 * - WhatsApp: `wa.me/?text=` opens the contact picker with the text (WhatsApp
 *   FAQ, click to chat); a Channel update is posted from the phone, and
 *   WhatsApp publishes no limit for one.
 * - Facebook's `sharer.php?u=` is the long-lived share link (Meta documents
 *   only its app-id `dialog/share`).
 * - Meta Business Suite's Planner schedules Instagram and Facebook; TikTok
 *   Studio and YouTube Studio schedule their own uploads.
 */

export type DestinationId =
  | "instagram"
  | "tiktok"
  | "youtube"
  | "facebook"
  | "whatsapp"
  | "reddit"
  | "x"
  | "threads"
  | "linkedin";

type SharePost = { text: string; title: string; url: string };

export type Destination = {
  id: DestinationId;
  name: string;
  /** The longest post text it takes, in characters; null when the platform
   * publishes no limit. */
  limit: number | null;
  /** A title field of its own and its limit (a Short's title, a Reddit post's). */
  titleLimit: number | null;
  /** How many hashtags the caption carries; never above the platform's cap. */
  hashtags: number;
  /** A link in the text opens. When it doesn't, the caption points to the bio
   * and the composer offers the tagged link to put there. */
  linkClickable: boolean;
  /** The platform's composer, prefilled; null where none exists. */
  share: ((post: SharePost) => string) | null;
  /** Where to upload or schedule it by hand. */
  studio: { label: string; href: string } | null;
  /** The one thing to remember when posting there. */
  note: string;
};

const q = encodeURIComponent;

const META_SUITE = {
  label: "Meta Business Suite",
  href: "https://business.facebook.com/",
} as const;

export const DESTINATIONS: readonly Destination[] = [
  {
    id: "instagram",
    name: "Instagram",
    limit: 2200,
    titleLimit: null,
    hashtags: 3,
    linkClickable: false,
    share: null,
    studio: META_SUITE,
    note: "Links in a caption don't open: put the tagged link in the bio or a Story's link sticker. Five hashtags at most. The Planner schedules Reels, posts and Stories.",
  },
  {
    id: "tiktok",
    name: "TikTok",
    limit: 2200,
    titleLimit: null,
    hashtags: 3,
    linkClickable: false,
    share: null,
    studio: {
      label: "TikTok Studio",
      href: "https://www.tiktok.com/tiktokstudio",
    },
    note: "Links in a caption don't open: the tagged link goes in the bio. TikTok Studio on a computer schedules an upload ahead.",
  },
  {
    id: "youtube",
    name: "YouTube Shorts",
    limit: 5000,
    titleLimit: 100,
    hashtags: 3,
    linkClickable: false,
    share: null,
    studio: { label: "YouTube Studio", href: "https://studio.youtube.com/" },
    note: "Links in a Short's description don't open: put the tagged link on the channel's profile. Schedule it on the upload's Visibility step.",
  },
  {
    id: "facebook",
    name: "Facebook",
    limit: 63206,
    titleLimit: null,
    hashtags: 2,
    linkClickable: true,
    share: ({ url }) =>
      `https://www.facebook.com/sharer/sharer.php?u=${q(url)}`,
    studio: META_SUITE,
    note: "The share dialog takes the link only: copy the text first and paste it. To post as the Page, or to schedule, use the Planner.",
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    limit: null,
    titleLimit: null,
    hashtags: 0,
    linkClickable: true,
    share: ({ text }) => `https://wa.me/?text=${q(text)}`,
    studio: null,
    note: "Share opens a chat picker. A Channel update is posted from the phone: copy the text there.",
  },
  {
    id: "reddit",
    name: "Reddit",
    limit: null,
    titleLimit: 300,
    hashtags: 0,
    linkClickable: true,
    share: ({ title, url }) =>
      `https://www.reddit.com/submit?url=${q(url)}&title=${q(title)}`,
    studio: null,
    note: "A link post with the title below. Read the subreddit's self-promotion rules first; the text suits a first comment.",
  },
  {
    id: "x",
    name: "X",
    limit: 280,
    titleLimit: null,
    hashtags: 2,
    linkClickable: true,
    share: ({ text }) => `https://x.com/intent/tweet?text=${q(text)}`,
    studio: null,
    note: "Share-only for now. Every link counts as 23 characters.",
  },
  {
    id: "threads",
    name: "Threads",
    limit: 500,
    titleLimit: null,
    hashtags: 1,
    linkClickable: true,
    share: ({ text }) => `https://www.threads.com/intent/post?text=${q(text)}`,
    studio: null,
    note: "Share-only for now. One topic tag per post.",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    limit: 3000,
    titleLimit: null,
    hashtags: 3,
    linkClickable: true,
    share: ({ url }) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${q(url)}`,
    studio: null,
    note: "Share-only for now. The share link takes the link only: copy the text first.",
  },
];

const DESTINATION_IDS = DESTINATIONS.map((d) => d.id);

export const isDestinationId = (value: unknown): value is DestinationId =>
  isOneOf(DESTINATION_IDS, value);

export const getDestination = (id: DestinationId): Destination =>
  DESTINATIONS.find((d) => d.id === id) ?? DESTINATIONS[0];

/** What X counts every link as, whatever its length (t.co). */
const X_LINK_LENGTH = 23;
const LINK_RE = /https?:\/\/\S+/g;

/** A post's length as its platform counts it: characters (an emoji is one),
 * and on X every link as 23. */
export const postLength = (text: string, id: DestinationId): number => {
  const counted =
    id === "x" ? text.replace(LINK_RE, "x".repeat(X_LINK_LENGTH)) : text;
  return Array.from(counted).length;
};

/** The page's link tagged for this channel and this piece, so a visit from it
 * reads as such in the analytics (Admin → Analytics → Traffic). */
export const taggedUrl = (
  url: string,
  source: DestinationId,
  campaign: string,
): string => {
  const tagged = new URL(url);
  tagged.searchParams.set("utm_source", source);
  tagged.searchParams.set("utm_medium", "social");
  tagged.searchParams.set("utm_campaign", campaign);
  return tagged.toString();
};
