import "server-only";

import { event } from "@/lib/log/logger";

/** A Backblaze B2 bucket, spoken to over its S3-compatible API. */
export type B2Config = {
  keyId: string;
  applicationKey: string;
  bucket: string;
  /** `https://s3.<region>.backblazeb2.com`. */
  endpoint: string;
  /** `us-west-004`: the part of the endpoint after `s3.`. */
  region: string;
  /** Where the bucket's files are served from, without a trailing slash:
   * `https://f004.backblazeb2.com/file/<bucket>`, or a CDN in front of it. */
  publicUrl: string;
};

const ENV_KEYS = {
  keyId: "B2_KEY_ID",
  applicationKey: "B2_APPLICATION_KEY",
  bucket: "B2_BUCKET",
  endpoint: "B2_ENDPOINT",
  region: "B2_REGION",
  publicUrl: "B2_PUBLIC_URL",
} as const satisfies Record<keyof B2Config, string>;

/** The variables that must hold an https URL (the picture resolver only
 * trusts https photos, and B2 serves nothing else). */
const URL_KEYS = new Set<keyof B2Config>(["endpoint", "publicUrl"]);

const isHttpsUrl = (value: string): boolean => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * The B2 settings from an environment: a config when all six are set (URLs
 * parsed, trailing slashes dropped), else null and what is missing or
 * malformed. Pure, so the storage check and the tests read any env.
 */
export const readB2Config = (
  env: Record<string, string | undefined>,
): { config: B2Config | null; missing: string[] } => {
  const values: Partial<B2Config> = {};
  const missing: string[] = [];
  for (const [field, name] of Object.entries(ENV_KEYS) as [
    keyof B2Config,
    string,
  ][]) {
    const raw = env[name]?.trim();
    // Only a URL loses its trailing slash: a key may end in one.
    const value = URL_KEYS.has(field) ? raw?.replace(/\/+$/, "") : raw;
    if (!value) missing.push(name);
    else if (URL_KEYS.has(field) && !isHttpsUrl(value)) {
      missing.push(`${name} (not an https URL)`);
    } else values[field] = value;
  }
  return missing.length
    ? { config: null, missing }
    : { config: values as B2Config, missing };
};

const read = readB2Config(process.env);

// Uploads stay off without a full config; half of one is a mistake worth a
// line in the logs, never a crash.
if (!read.config && read.missing.length < Object.keys(ENV_KEYS).length) {
  event.warn("storage.config-incomplete", { missing: read.missing });
}

/** The bucket, read once; null keeps photo uploads off everywhere. */
export const B2_CONFIG: B2Config | null = read.config;
