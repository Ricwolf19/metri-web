/**
 * Better Auth answers a rate-limited request with a 429 whose wait is only in
 * its `X-Retry-After` header (seconds), and its client hands a form the JSON
 * body alone. This copies the wait into the body as `retryAfter`, so
 * `authErrorMessage` can say how long. Any other response passes untouched
 * (`undefined` tells the client's `onResponse` hook to keep it).
 */
export const carryRetryAfter = async (
  response: Response,
): Promise<Response | undefined> => {
  if (response.status !== 429) return undefined;
  const retryAfter = Number(response.headers.get("x-retry-after"));
  if (!Number.isFinite(retryAfter) || retryAfter <= 0) return undefined;
  const body: unknown = await response
    .clone()
    .json()
    .catch(() => null);
  // Not `Response.json()`: Safari before 17 lacks it.
  return new Response(
    JSON.stringify({
      ...(body && typeof body === "object" ? body : {}),
      retryAfter,
    }),
    {
      status: 429,
      statusText: response.statusText,
      headers: { "content-type": "application/json" },
    },
  );
};
