import { describe, expect, it } from "vitest";

import { b2Hint } from "./hints";

/** An error shaped like the AWS SDK's. */
const sdk = (name: string, message = "", status?: number) =>
  Object.assign(new Error(message), {
    name,
    ...(status ? { $metadata: { httpStatusCode: status } } : {}),
  });

describe("b2Hint (bun run storage:check)", () => {
  it("points a host that doesn't resolve at the endpoint, or at the public URL", () => {
    const dns = Object.assign(new Error("getaddrinfo ENOTFOUND s3.x"), {
      code: "ENOTFOUND",
    });
    expect(b2Hint("put", dns)).toMatch(/^B2_ENDPOINT's host/);
    // Bun's socket failure, as `bun run storage:check` sees it.
    const bun = Object.assign(
      new Error("Was there a typo in the url or port?"),
      {
        code: "FailedToOpenSocket",
      },
    );
    expect(b2Hint("put", bun)).toMatch(/^B2_ENDPOINT's host/);
    expect(b2Hint("read", new TypeError("fetch failed: ENOTFOUND"))).toMatch(
      /^B2_PUBLIC_URL's host/,
    );
  });

  it("points a wrong region at the endpoint and region", () => {
    expect(
      b2Hint(
        "put",
        sdk("AuthorizationHeaderMalformed", "the region 'us-east-1' is wrong"),
      ),
    ).toMatch(/endpoint or region/);
  });

  it("names the key for a bad key id or secret", () => {
    expect(b2Hint("put", sdk("InvalidAccessKeyId"))).toMatch(/B2_KEY_ID/);
    expect(b2Hint("put", sdk("SignatureDoesNotMatch"))).toMatch(
      /B2_APPLICATION_KEY/,
    );
  });

  it("asks for read and write when the key may not write or delete", () => {
    expect(b2Hint("put", sdk("AccessDenied", "", 403))).toMatch(
      /Read and Write/,
    );
    expect(b2Hint("delete", sdk("AccessDenied", "", 403))).toMatch(
      /can't delete/,
    );
  });

  it("names the checksum setting when B2 refuses the header", () => {
    expect(
      b2Hint(
        "put",
        sdk("InvalidArgument", "Unsupported header 'x-amz-checksum-crc32'"),
      ),
    ).toMatch(/WHEN_REQUIRED/);
  });

  it("calls a 401 or 403 on the public URL a private bucket", () => {
    expect(b2Hint("read", 401)).toMatch(/private/);
    expect(b2Hint("read", 403)).toMatch(/Files in Bucket are: Public/);
    expect(b2Hint("read", 404)).toMatch(/Friendly URL/);
  });
});
