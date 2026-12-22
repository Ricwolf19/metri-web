/**
 * Sentry client SDK — runs in the browser.
 *
 * Sample rates are tuned for low-cost observability without drowning the issue
 * feed: 1.0 in development for fast feedback, 0.1 in production by default so a
 * typical day of traffic stays well inside the free tier. Replay / Feedback are
 * left off for now (commented-out hook in `withSentryConfig` reminds us where
 * to re-enable them); Logs are on so our structured logger can also pipe into
 * Sentry's "Logs" view.
 *
 * DSN resolution: prefer an env var (so we can rotate projects without a code
 * deploy); fall back to `undefined` so Sentry no-ops cleanly in environments
 * where the var isn't set (e.g. CI preview deploys).
 */
import * as Sentry from "@sentry/nextjs";

import { guardTranslatorDom } from "@/lib/dom/translator-guard";

// Before hydration (this file runs ahead of the app): a page translator's
// rewritten text must not crash React's next commit (METRI-WEB-8).
guardTranslatorDom();

const dsn =
  process.env.NEXT_PUBLIC_SENTRY_DSN ?? process.env.SENTRY_DSN ?? undefined;

Sentry.init({
  dsn,
  dataCollection: {
    userInfo: false,
    httpBodies: [],
  },
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
  enableLogs: true,
  // Benign network noise, not actionable bugs: cancelled RSC prefetches, ad
  // blockers dropping analytics/tunnel requests, brief offline states. These
  // surface as unhandled "Failed to fetch" rejections from Sentry's own fetch
  // instrumentation and would otherwise drown the issue feed.
  ignoreErrors: [
    /Failed to fetch/i,
    /Load failed/i,
    /NetworkError when attempting to fetch/i,
    // Structured-data scanners injected by browser extensions: they read our
    // JSON-LD and call a string method on a field they assumed was there.
    // Nothing in this app reads `@context` at runtime, so such an error is
    // always theirs — and Safari attributes an injected inline script to the
    // page URL, which is why `denyUrls` below never matched it.
    /\["@context"\]\.(toLowerCase|startsWith|indexOf|match|replace)/,
    // Instagram's and Facebook's Android in-app browsers inject a script
    // (`app://navigation_performance_logger_android`) that posts to a Java
    // bridge the WebView already tore down. This app has no Java bridge, so
    // the error is always theirs (METRI-WEB-D).
    /Java object is gone/,
  ],
  // Errors thrown from an extension content script. The SDK's default
  // eventFilters already cover the well-known extension *messages*
  // ("Script error.", googletag, solana, _AutofillCallbackHandler); this adds
  // the protocol-level catch. Deliberately not `allowUrls`, which would also
  // drop real errors whose stack came back truncated or unsymbolicated.
  // Page translators (Chrome/Edge "Translate this page", extensions) replace
  // React-owned text nodes in place; the next commit then fails to remove or
  // reorder a node React no longer owns. `guardTranslatorDom` above stops the
  // crash; this is the backstop for one that still slips through. Dropped
  // only when the page shows the translator's own markers, so a real DOM bug
  // of ours still reports. It can't see a crash that reached `global-error`:
  // React strips `<html>`'s attributes when it takes the root over.
  beforeSend: (event, hint) => {
    const message = String(
      (hint.originalException as { message?: unknown } | undefined)?.message ??
        event.message ??
        "",
    );
    const domReorder =
      /Failed to execute '(removeChild|insertBefore)' on 'Node'/.test(message);
    if (domReorder && typeof document !== "undefined") {
      const root = document.documentElement;
      const translated =
        root.classList.contains("translated-ltr") ||
        root.classList.contains("translated-rtl") ||
        document.querySelector("font[style*='vertical-align: inherit']") !==
          null;
      if (translated) return null;
    }
    return event;
  },
  denyUrls: [
    /^chrome-extension:\/\//i,
    /^moz-extension:\/\//i,
    /^safari-(web-)?extension:\/\//i,
    /^webkit-masked-url:/i,
  ],
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
