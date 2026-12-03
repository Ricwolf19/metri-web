/**
 * Which client a session came from, read off its stored user agent: the Metri
 * app (Android's okhttp, iOS's CFNetwork/Darwin), a browser by name, or a
 * script (an HTTP library, a headless browser, a crawler). Pure and
 * client-safe. The users list's SQL builds its "script client" test from the
 * same `SCRIPT_AGENTS` (`scriptAgentSql` in `users-sql.ts`), so the list's
 * filter and the labels it prints never disagree.
 */

export type ClientKind =
  | "android-app"
  | "ios-app"
  | "browser"
  | "script"
  | "unknown";

export type ClientInfo = {
  kind: ClientKind;
  /** What the admin reads: "Android app", "Chrome", "curl"… */
  label: string;
  /** A browser's system, when its agent names one. */
  os: string | null;
};

/** A lowercase token found anywhere in the lowercased agent, or the whole
 * agent when `exact` (Node's own fetch sends just "node"). */
export type AgentRule = { token: string; label: string; exact?: boolean };

/**
 * Agents that are a program, not a person's app or browser. Checked first, so
 * Headless Chrome is never read as Chrome. Tokens hold only `[a-z0-9./ -]`:
 * the SQL twin inlines them as literals (`user-agent.test.ts` holds it).
 */
export const SCRIPT_AGENTS: readonly AgentRule[] = [
  { token: "headlesschrome", label: "Headless Chrome" },
  { token: "phantomjs", label: "PhantomJS" },
  { token: "python", label: "Python" },
  { token: "curl/", label: "curl" },
  { token: "wget/", label: "Wget" },
  { token: "node-fetch", label: "node-fetch" },
  { token: "undici", label: "Node" },
  { token: "node", label: "Node", exact: true },
  { token: "axios/", label: "axios" },
  { token: "go-http-client", label: "Go" },
  { token: "java-http-client", label: "Java" },
  { token: "apache-httpclient", label: "Java" },
  { token: "libwww-perl", label: "Perl" },
  { token: "ruby", label: "Ruby", exact: true },
  { token: "guzzlehttp", label: "PHP" },
  { token: "httpie/", label: "HTTPie" },
  { token: "postmanruntime/", label: "Postman" },
  { token: "insomnia/", label: "Insomnia" },
  { token: "bun/", label: "Bun" },
  { token: "deno/", label: "Deno" },
  { token: "scrapy", label: "Scrapy" },
  { token: "bot/", label: "Crawler" },
  { token: "crawler", label: "Crawler" },
  { token: "spider", label: "Crawler" },
];

/** The Metri app's HTTP stacks: React Native's okhttp on Android, the
 * system's CFNetwork on iOS ("Metri/34 CFNetwork/1498 Darwin/24.6.0"). */
const APP_AGENTS: readonly (AgentRule & { kind: ClientKind })[] = [
  { token: "okhttp", label: "Android app", kind: "android-app" },
  { token: "cfnetwork", label: "iOS app", kind: "ios-app" },
  { token: "darwin/", label: "iOS app", kind: "ios-app" },
];

/** Browsers by their own token, most specific first: Edge, Opera, Samsung
 * and the in-app browsers all also say "Chrome" or "Safari". */
const BROWSERS: readonly { tokens: readonly string[]; label: string }[] = [
  { tokens: ["edg/", "edga/", "edgios/"], label: "Edge" },
  { tokens: ["opr/", "opios/", "opera"], label: "Opera" },
  { tokens: ["samsungbrowser/"], label: "Samsung Internet" },
  { tokens: ["yabrowser/"], label: "Yandex" },
  { tokens: ["vivaldi/"], label: "Vivaldi" },
  { tokens: ["duckduckgo/"], label: "DuckDuckGo" },
  { tokens: ["instagram"], label: "Instagram" },
  { tokens: ["fban/", "fbav/"], label: "Facebook" },
  { tokens: ["firefox/", "fxios/"], label: "Firefox" },
  { tokens: ["crios/", "chrome/", "chromium/"], label: "Chrome" },
  { tokens: ["safari/"], label: "Safari" },
];

/** iPhone before macOS ("like Mac OS X"), Android before Linux. */
const SYSTEMS: readonly { tokens: readonly string[]; label: string }[] = [
  { tokens: ["iphone", "ipad", "ipod"], label: "iOS" },
  { tokens: ["android"], label: "Android" },
  { tokens: ["cros"], label: "ChromeOS" },
  { tokens: ["windows"], label: "Windows" },
  { tokens: ["macintosh", "mac os x"], label: "macOS" },
  { tokens: ["linux"], label: "Linux" },
];

const matches = (agent: string, rule: AgentRule) =>
  rule.exact ? agent === rule.token : agent.includes(rule.token);

/** The script rule an agent matches, if any (the SQL twin's logic). */
export const scriptAgent = (
  userAgent: string | null | undefined,
): AgentRule | null => {
  const agent = (userAgent ?? "").toLowerCase();
  if (!agent) return null;
  return SCRIPT_AGENTS.find((rule) => matches(agent, rule)) ?? null;
};

const firstOf = <T extends { tokens: readonly string[] }>(
  agent: string,
  list: readonly T[],
) => list.find((entry) => entry.tokens.some((t) => agent.includes(t)));

/** An unrecognised agent's own product name ("Dalvik/2.1.0 …" → "Dalvik"). */
const productName = (userAgent: string) => {
  const name = /^[A-Za-z][\w.-]{0,23}/.exec(userAgent.trim())?.[0];
  return name ?? "Unknown";
};

/** Classify one session's user agent. */
export const classifyUserAgent = (
  userAgent: string | null | undefined,
): ClientInfo => {
  const raw = userAgent?.trim() ?? "";
  if (!raw) return { kind: "unknown", label: "No user agent", os: null };
  // Untrimmed, exactly as the SQL twin sees the column.
  const script = scriptAgent(userAgent);
  if (script) return { kind: "script", label: script.label, os: null };

  const agent = raw.toLowerCase();
  const app = APP_AGENTS.find((rule) => matches(agent, rule));
  if (app) return { kind: app.kind, label: app.label, os: null };

  if (agent.startsWith("mozilla/")) {
    const browser = firstOf(agent, BROWSERS);
    const os = firstOf(agent, SYSTEMS)?.label ?? null;
    return { kind: "browser", label: browser?.label ?? "Browser", os };
  }
  return { kind: "unknown", label: productName(raw), os: null };
};

/** The distinct clients behind a list of agents, in the order given (the
 * list passes the most recently seen first). */
export const summarizeClients = (
  userAgents: readonly (string | null)[],
): ClientInfo[] => {
  const seen = new Set<string>();
  const clients: ClientInfo[] = [];
  for (const agent of userAgents) {
    const client = classifyUserAgent(agent);
    const key = `${client.kind}:${client.label}`;
    if (seen.has(key)) continue;
    seen.add(key);
    clients.push(client);
  }
  return clients;
};
