import { type NextRequest, NextResponse, type ProxyConfig } from "next/server";

import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/config";
import { ROUTES } from "@/lib/i18n/routes";
import { legacyTarget } from "@/lib/legacy-domain";
import { siteUrl } from "@/lib/utils";

/**
 * Device-language detection for first-time visitors, after the old domain's
 * pages have moved (`movedPage`).
 *
 * On the FIRST visit (no `LOCALE_COOKIE`) to an English (root) path, if the
 * browser's most-preferred language is Spanish we 307-redirect to the ES
 * sibling and persist the cookie so it never redirects again. Any explicit
 * choice is captured by stamping the cookie with the locale of the URL the
 * visitor actually lands on — so navigating EN↔ES (e.g. via LocaleToggle)
 * always wins over detection. Both URLs stay independently crawlable: crawlers
 * are never redirected (`isCrawler`), and the 307 keeps it non-authoritative.
 */

const EN_TO_ES = new Map<string, string>(
  Object.values(ROUTES).map((r) => [r.en, r.es]),
);

/** Most-preferred language from an Accept-Language header (respects q-weights). */
const preferredLang = (header: string | null): string | null => {
  if (!header) return null;
  const best = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const weight = q ? Number.parseFloat(q.slice(2)) : 1;
      return {
        tag: tag.trim().toLowerCase(),
        weight: Number.isNaN(weight) ? 0 : weight,
      };
    })
    .filter((l) => l.tag && l.tag !== "*")
    .sort((a, b) => b.weight - a.weight)[0];
  return best?.tag ?? null;
};

const prefersSpanish = (header: string | null): boolean => {
  const tag = preferredLang(header);
  return tag === "es" || (tag?.startsWith("es-") ?? false);
};

/**
 * Search engines and link-preview fetchers. Googlebot usually sends no
 * Accept-Language, but its locale-aware crawling sends one, and so can
 * Bingbot or a chat app unfurling a link from a Spanish phone: each must
 * still get the English page at the English URL, or that URL reads as a
 * redirect to its Spanish sibling. Matching broadly is safe, because a false
 * positive only means a person isn't redirected and keeps the language switch.
 * The generic tokens cover Bing (`bingbot`, `MicrosoftPreview`) and Baidu
 * (`Baiduspider`); the names are for fetchers without one (`Google-
 * InspectionTool`, `GoogleOther`, `YandexImages`, WhatsApp). No bare `bing`:
 * it only matched people, in the Bing app (`BingWeb`, `BingSapphire`).
 */
const CRAWLER_UA =
  /bot|crawl|spider|slurp|google|yandex|facebookexternalhit|whatsapp|preview/i;

const isCrawler = (request: NextRequest): boolean =>
  CRAWLER_UA.test(request.headers.get("user-agent") ?? "");

const localeForPath = (pathname: string): Locale =>
  pathname === "/es" || pathname.startsWith("/es/") ? "es" : "en";

/**
 * Only a real page navigation may be redirected. A Server Action is a POST to
 * the page's own pathname; redirecting it hands the client an HTML page where
 * it expects a Flight response ("An unexpected response was received from the
 * server"). The method is the reliable signal: Next strips the `rsc` /
 * `next-action` / prefetch headers before the proxy runs, and it already
 * turns a redirect on an RSC GET into a client-side navigation. `sec-fetch-mode`
 * additionally lets same-origin `fetch()` GETs through untouched.
 */
const isDocumentNavigation = (request: NextRequest): boolean => {
  if (request.method !== "GET") return false;
  const mode = request.headers.get("sec-fetch-mode");
  return mode === null || mode === "navigate";
};

/**
 * A page asked for on the old domain (`lib/legacy-domain.ts`) moves for good
 * (308) to the same path on `siteUrl`, for people and crawlers alike: unlike
 * the language redirect, this one is how search engines learn of the move.
 * Page loads only: the matcher already leaves the API, `/og` and
 * `/download/apk` answering on the old domain, and a fetch or a Server Action
 * is never redirected (`isDocumentNavigation`).
 */
const movedPage = (request: NextRequest): NextResponse | null => {
  if (request.method !== "HEAD" && !isDocumentNavigation(request)) return null;
  const target = legacyTarget(request.nextUrl, siteUrl);
  return target ? NextResponse.redirect(target, 308) : null;
};

export const proxy = (request: NextRequest): NextResponse => {
  const moved = movedPage(request);
  if (moved) return moved;
  if (!isDocumentNavigation(request)) return NextResponse.next();
  const { pathname } = request.nextUrl;
  const hasCookie = request.cookies.has(LOCALE_COOKIE);
  const locale = localeForPath(pathname);

  // Already chosen, or already crawlable as-is: just stabilize the cookie.
  if (hasCookie || locale === "es") {
    const res = NextResponse.next();
    if (!hasCookie) res.cookies.set(LOCALE_COOKIE, locale, { path: "/" });
    return res;
  }

  // First visit to an EN path. If a person's device prefers Spanish and we
  // know the ES sibling, 307-redirect once; otherwise stay on EN. Either way,
  // persist.
  if (
    !isCrawler(request) &&
    prefersSpanish(request.headers.get("accept-language"))
  ) {
    const esPath = EN_TO_ES.get(pathname);
    if (esPath) {
      const url = request.nextUrl.clone();
      url.pathname = esPath;
      const res = NextResponse.redirect(url, 307);
      res.cookies.set(LOCALE_COOKIE, "es", { path: "/" });
      return res;
    }
  }

  const res = NextResponse.next();
  res.cookies.set(LOCALE_COOKIE, "en", { path: "/" });
  return res;
};

export const config: ProxyConfig = {
  /**
   * Run on page navigations only. Exclude Next internals, the API, SEO/PWA
   * files, and any path with a file extension (static assets, OG images,
   * favicons), so the proxy never redirects those.
   *
   * Nor on the router's own requests: a client navigation or prefetch (`rsc`)
   * and a Server Action (`next-action`) already pass through untouched
   * (`isDocumentNavigation`). On Vercel the proxy is Node.js compute in front
   * of the CDN cache, billed per run, and a page view fires dozens of
   * prefetches: skipped here, they never start it. The matcher still sees
   * these headers; only `request.headers` inside the proxy has them stripped.
   */
  matcher: [
    {
      source:
        "/((?!_next/|api/|relay/|monitoring|og/|download/apk|sitemap.xml|robots.txt|manifest.webmanifest|sw.js|offline|.*\\.).*)",
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-action" },
      ],
    },
  ],
};
