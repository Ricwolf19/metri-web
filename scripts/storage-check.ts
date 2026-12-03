/**
 * Prove the Backblaze B2 setup for profile photos, end to end, with the same
 * client the site builds (`lib/storage/b2.ts`):
 *
 *   bun run storage:check
 *
 * Reads the `B2_*` variables (Bun loads `.env`; or pass them inline), then:
 *   1. puts a 1×1 PNG at `healthcheck/<timestamp>.png`,
 *   2. fetches it from `B2_PUBLIC_URL`: 200 and `image/png` expected,
 *   3. deletes it (that version, so no hidden copy is left behind).
 * Each step prints ✓ or ✗, a ✗ with what usually causes it. Exits 1 on any ✗.
 * Uploads nothing else and reads no database.
 */
import {
  DeleteObjectCommand,
  PutObjectCommand,
  type S3Client,
} from "@aws-sdk/client-s3";

import { createB2Client, publicUrlFor } from "@/lib/storage/b2";
import { readB2Config } from "@/lib/storage/config";
import { b2Hint } from "@/lib/storage/hints";

/** A real 1×1 transparent PNG. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

const ok = (label: string, detail: string) =>
  console.log(`✓ ${label.padEnd(12)} ${detail}`);

const fail = (label: string, detail: string, hint: string) => {
  console.log(`✗ ${label.padEnd(12)} ${detail}`);
  console.log(`  ${" ".repeat(12)} → ${hint}`);
};

const describe = (error: unknown): string => {
  const e = error as {
    name?: string;
    code?: string;
    message?: string;
    $metadata?: { httpStatusCode?: number };
  };
  const status = e?.$metadata?.httpStatusCode;
  return [e?.name, e?.code, status && `HTTP ${status}`, e?.message]
    .filter(Boolean)
    .join(": ");
};

const put = async (client: S3Client, bucket: string, key: string) => {
  const out = await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: PNG,
      ContentType: "image/png",
    }),
  );
  return out.VersionId;
};

const main = async (): Promise<boolean> => {
  const { config, missing } = readB2Config(process.env);
  if (!config) {
    fail(
      "config",
      `missing or malformed: ${missing.join(", ")}`,
      "set all six B2_* variables (docs/development.md, Storage); uploads stay off until then",
    );
    return false;
  }
  ok(
    "config",
    `bucket ${config.bucket} at ${config.endpoint} (${config.region}), key ${config.keyId.slice(0, 6)}…`,
  );

  const client = createB2Client(config);
  const key = `healthcheck/${Date.now()}.png`;
  const url = publicUrlFor(config.publicUrl)(key);

  let versionId: string | undefined;
  try {
    versionId = await put(client, config.bucket, key);
    ok("upload", `put ${key} (${PNG.length} B)`);
  } catch (error) {
    fail("upload", describe(error), b2Hint("put", error));
    return false;
  }

  let passed = true;
  try {
    const res = await fetch(url, { cache: "no-store" });
    const type = res.headers.get("content-type") ?? "none";
    if (res.status !== 200) {
      passed = false;
      fail(
        "public read",
        `HTTP ${res.status} from ${url}`,
        b2Hint("read", res.status),
      );
    } else if (!type.startsWith("image/png")) {
      passed = false;
      fail(
        "public read",
        `content-type ${type} from ${url}`,
        "the object was served without the type it was stored with: check what sits in front of B2_PUBLIC_URL (a CDN rule rewriting Content-Type)",
      );
    } else {
      ok("public read", `200 ${type} from ${url}`);
    }
  } catch (error) {
    passed = false;
    fail("public read", `${describe(error)} (${url})`, b2Hint("read", error));
  }

  // Deleting the version just written leaves nothing behind; without a
  // version id B2 only hides the file, and the lifecycle rule clears it.
  try {
    await client.send(
      new DeleteObjectCommand({
        Bucket: config.bucket,
        Key: key,
        ...(versionId ? { VersionId: versionId } : {}),
      }),
    );
    ok("delete", versionId ? `removed ${key}` : `hid ${key} (no version id)`);
  } catch (error) {
    passed = false;
    fail("delete", describe(error), b2Hint("delete", error));
  }

  return passed;
};

main()
  .then((passed) => {
    console.log(
      passed
        ? "\nB2 is ready: profile photo uploads will work.\n"
        : "\nB2 isn't ready yet; fix the ✗ above and run this again.\n",
    );
    process.exit(passed ? 0 : 1);
  })
  .catch((error: unknown) => {
    console.error("✗ storage check crashed:", error);
    process.exit(1);
  });
