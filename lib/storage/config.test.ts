import { describe, expect, it } from "vitest";

import { readB2Config } from "./config";

const ENV = {
  B2_KEY_ID: "004abc0000000000000000001",
  B2_APPLICATION_KEY: "K004secret/",
  B2_BUCKET: "metri-avatars",
  B2_ENDPOINT: "https://s3.us-west-004.backblazeb2.com/",
  B2_REGION: "us-west-004",
  B2_PUBLIC_URL: "https://f004.backblazeb2.com/file/metri-avatars/",
};

describe("readB2Config", () => {
  it("reads all six variables, dropping a URL's trailing slash", () => {
    expect(readB2Config(ENV)).toEqual({
      config: {
        keyId: "004abc0000000000000000001",
        // A key keeps its own trailing slash: it is part of the secret.
        applicationKey: "K004secret/",
        bucket: "metri-avatars",
        endpoint: "https://s3.us-west-004.backblazeb2.com",
        region: "us-west-004",
        publicUrl: "https://f004.backblazeb2.com/file/metri-avatars",
      },
      missing: [],
    });
  });

  it("is off with none of them, and says so", () => {
    const { config, missing } = readB2Config({});
    expect(config).toBeNull();
    expect(missing).toHaveLength(6);
  });

  it("is off with only some of them, and names the rest", () => {
    expect(
      readB2Config({ ...ENV, B2_APPLICATION_KEY: " ", B2_REGION: undefined }),
    ).toEqual({
      config: null,
      missing: ["B2_APPLICATION_KEY", "B2_REGION"],
    });
  });

  it("is off when a URL isn't https", () => {
    expect(
      readB2Config({
        ...ENV,
        B2_ENDPOINT: "s3.us-west-004.backblazeb2.com",
        B2_PUBLIC_URL: "http://f004.backblazeb2.com/file/metri-avatars",
      }),
    ).toEqual({
      config: null,
      missing: [
        "B2_ENDPOINT (not an https URL)",
        "B2_PUBLIC_URL (not an https URL)",
      ],
    });
  });
});
