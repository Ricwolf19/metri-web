/**
 * What `bun run storage:check` says about a failed step: the usual cause of
 * each B2 error, in setup terms. Pure, so its readings are tested without a
 * bucket.
 */

type Step = "put" | "read" | "delete";

type SdkError = {
  name?: string;
  code?: string;
  message?: string;
  $metadata?: { httpStatusCode?: number };
};

const ENDPOINT =
  "B2_ENDPOINT and B2_REGION come from the bucket's Endpoint (Buckets → your bucket): https://s3.<region>.backblazeb2.com and <region>, e.g. us-west-004";

const CHECKSUM =
  "B2 refused a checksum header: the client must keep requestChecksumCalculation and responseChecksumValidation at WHEN_REQUIRED (lib/storage/b2.ts); an AWS SDK upgrade may have changed what it sends";

const PUBLIC_URL =
  "B2_PUBLIC_URL is the Friendly URL of any file in the bucket, up to the bucket's name: https://f00N.backblazeb2.com/file/<bucket> (N is your cluster's)";

const readHint = (status: number): string => {
  if (status === 401 || status === 403) {
    return "the bucket is private: Buckets → Bucket Settings → Files in Bucket are: Public";
  }
  if (status === 404) return `nothing at that URL. ${PUBLIC_URL}`;
  return `B2_PUBLIC_URL answered HTTP ${status}. ${PUBLIC_URL}`;
};

export const b2Hint = (step: Step, failure: unknown): string => {
  if (step === "read" && typeof failure === "number") return readHint(failure);

  const e = (failure ?? {}) as SdkError;
  const text = `${e.name ?? ""} ${e.code ?? ""} ${e.message ?? ""}`;
  const status = e.$metadata?.httpStatusCode;

  // Node's DNS and socket codes, and Bun's.
  if (
    /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|getaddrinfo|ConnectionRefused|FailedToOpenSocket/i.test(
      text,
    )
  ) {
    return step === "read"
      ? `B2_PUBLIC_URL's host can't be reached. ${PUBLIC_URL}`
      : `B2_ENDPOINT's host can't be reached. ${ENDPOINT}`;
  }
  if (step === "read") {
    return `the public URL couldn't be fetched. ${PUBLIC_URL}`;
  }
  if (/checksum|crc32|content-md5/i.test(text)) return CHECKSUM;
  if (/InvalidAccessKeyId/i.test(text)) {
    return "B2 doesn't know B2_KEY_ID: use the keyID of an application key (App Keys), not the master key's or the account ID";
  }
  if (/SignatureDoesNotMatch/i.test(text)) {
    return `B2_APPLICATION_KEY doesn't match B2_KEY_ID (B2 shows it once, at creation: make a new key if it's lost), or B2_REGION isn't the endpoint's. ${ENDPOINT}`;
  }
  if (
    /AuthorizationHeaderMalformed|PermanentRedirect|IncorrectEndpoint|region/i.test(
      text,
    ) ||
    status === 301
  ) {
    return `the endpoint or region isn't the bucket's. ${ENDPOINT}`;
  }
  if (/NoSuchBucket/i.test(text)) {
    return "B2_BUCKET isn't a bucket this key can see: check its name, and that the key is restricted to it";
  }
  if (/AccessDenied|Unauthorized|Forbidden/i.test(text) || status === 403) {
    return step === "delete"
      ? "the key can't delete files: give it Read and Write access"
      : "the key can't write to this bucket: create an application key restricted to it, with Read and Write access";
  }
  return "unexpected: the line above is B2's own answer";
};
