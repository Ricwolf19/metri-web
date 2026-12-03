import "server-only";

import { S3Client } from "@aws-sdk/client-s3";

import { B2_CONFIG, type B2Config } from "@/lib/storage/config";

/**
 * An S3 client for a B2 bucket. The two checksum settings matter: by default
 * the AWS SDK adds CRC checksum headers to every request and validates them on
 * responses, and B2's S3 API can refuse those headers. `WHEN_REQUIRED` sends a
 * checksum only where the S3 operation demands one.
 */
export const createB2Client = (config: B2Config): S3Client =>
  new S3Client({
    endpoint: config.endpoint,
    region: config.region,
    credentials: {
      accessKeyId: config.keyId,
      secretAccessKey: config.applicationKey,
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    // The SDK sets no deadline of its own: a stalled bucket would otherwise
    // hold an upload until Vercel's max duration ends it.
    requestHandler: { connectionTimeout: 3_000, requestTimeout: 15_000 },
  });

/** The public URL of a key: each path segment encoded, the slashes kept. */
export const publicUrlFor =
  (base: string) =>
  (key: string): string =>
    `${base}/${key.split("/").map(encodeURIComponent).join("/")}`;

export type B2Bucket = {
  client: S3Client;
  bucket: string;
  publicBase: string;
  publicUrl: (key: string) => string;
};

let bucket: B2Bucket | null = null;

/** The configured bucket and its one client, built on first use; null while
 * the B2 variables are unset. */
export const b2Bucket = (): B2Bucket | null => {
  if (!B2_CONFIG) return null;
  bucket ??= {
    client: createB2Client(B2_CONFIG),
    bucket: B2_CONFIG.bucket,
    publicBase: B2_CONFIG.publicUrl,
    publicUrl: publicUrlFor(B2_CONFIG.publicUrl),
  };
  return bucket;
};
