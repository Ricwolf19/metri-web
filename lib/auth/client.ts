"use client";

import { createAuthClient } from "better-auth/react";

import { carryRetryAfter } from "./retry-after";

/**
 * No `baseURL` on purpose: the client then resolves to `window.location.origin`,
 * so every auth call is SAME-ORIGIN with the page the user is on. Passing an
 * absolute URL (e.g. the apex `metrifitness.com`) while the user is on `www.metrifitness.com`
 * made each request cross-origin → it hit the www↔apex canonical 301 → the CORS
 * preflight failed ("Redirect is not allowed for a preflight request") and the
 * sign-in/up spinner hung forever. Same-origin sidesteps CORS entirely.
 *
 * A rate-limited answer carries its wait into the error the forms read
 * (`carryRetryAfter`), so they can say when to try again.
 */
export const authClient = createAuthClient({
  fetchOptions: {
    onResponse: ({ response }) => carryRetryAfter(response),
  },
});

export const { signOut, useSession } = authClient;
