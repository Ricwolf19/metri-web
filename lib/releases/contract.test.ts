import { describe, expect, it } from "vitest";

import {
  apkVersionOf,
  compareVersions,
  type Manifest,
  parseManifest,
  versionOfTag,
} from "./contract";

// release.json as the app's CI writes it: an APK release names its own APK,
// an OTA release an earlier APK release's (`apkTag`). Releases from before
// `kind` and `apkTag` existed are APK releases and must keep parsing.

const SHA = "a".repeat(64);
const TAG = "metri-v1.27.0";

const apkManifest = (over: Record<string, unknown> = {}) => ({
  version: "1.27.0",
  tag: TAG,
  runtimeVersion: "fp-new",
  apk: "metri-1.27.0.apk",
  sha256: SHA,
  sizeBytes: 81_234_567,
  kind: "apk",
  apkTag: TAG,
  ...over,
});

const otaManifest = (over: Record<string, unknown> = {}) =>
  apkManifest({
    runtimeVersion: "fp-old",
    apk: "metri-1.26.0.apk",
    kind: "ota",
    apkTag: "metri-v1.26.0",
    ...over,
  });

describe("parseManifest", () => {
  it("reads an older release.json without kind or apkTag as its own APK", () => {
    const old: Record<string, unknown> = apkManifest();
    delete old.kind;
    delete old.apkTag;
    expect(parseManifest(old, TAG)).toEqual<Manifest>({
      version: "1.27.0",
      tag: TAG,
      runtimeVersion: "fp-new",
      apk: "metri-1.27.0.apk",
      sha256: SHA,
      sizeBytes: 81_234_567,
      kind: "apk",
      apkTag: TAG,
    });
  });

  it("reads an APK release that states its kind and apkTag", () => {
    expect(parseManifest(apkManifest(), TAG)).toMatchObject({
      kind: "apk",
      apkTag: TAG,
    });
  });

  it("reads an OTA release that points at an earlier APK release", () => {
    expect(parseManifest(otaManifest(), TAG)).toEqual<Manifest>({
      version: "1.27.0",
      tag: TAG,
      runtimeVersion: "fp-old",
      apk: "metri-1.26.0.apk",
      sha256: SHA,
      sizeBytes: 81_234_567,
      kind: "ota",
      apkTag: "metri-v1.26.0",
    });
  });

  it("lowercases the checksum", () => {
    expect(
      parseManifest(apkManifest({ sha256: "A".repeat(64) }), TAG)?.sha256,
    ).toBe(SHA);
  });

  it.each([
    ["an unknown kind", apkManifest({ kind: "patch" })],
    [
      "an APK release naming another release's APK",
      apkManifest({ apkTag: "metri-v1.26.0", apk: "metri-1.26.0.apk" }),
    ],
    [
      "an APK release naming another version's file",
      apkManifest({ apk: "metri-1.26.0.apk" }),
    ],
    [
      "an OTA release pointing at itself",
      otaManifest({ apkTag: TAG, apk: "metri-1.27.0.apk" }),
    ],
    [
      "an OTA release pointing at a newer release",
      otaManifest({ apkTag: "metri-v1.28.0", apk: "metri-1.28.0.apk" }),
    ],
    [
      "an OTA apkTag that isn't a release tag",
      otaManifest({ apkTag: "apk-beta" }),
    ],
    [
      "an OTA apkTag aimed at a path",
      otaManifest({ apkTag: "metri-v1.26.0/../x" }),
    ],
    ["an OTA apkTag that isn't a string", otaManifest({ apkTag: 126 })],
    [
      "an OTA APK named after its own version",
      otaManifest({ apk: "metri-1.27.0.apk" }),
    ],
    [
      "an OTA APK named after neither version",
      otaManifest({ apk: "metri-1.25.0.apk" }),
    ],
    ["a tag that isn't the release's", apkManifest({ tag: "metri-v1.26.0" })],
    ["a version that isn't the tag's", apkManifest({ version: "9.9.9" })],
    ["an empty runtime", apkManifest({ runtimeVersion: "" })],
    ["a malformed checksum", apkManifest({ sha256: "not-a-hash" })],
    [
      "a size that isn't a whole positive number",
      apkManifest({ sizeBytes: 1.5 }),
    ],
  ])("refuses %s", (_label, manifest) => {
    expect(parseManifest(manifest, TAG)).toBeNull();
  });

  it.each([null, [], "release.json", 42])("refuses %j", (raw) => {
    expect(parseManifest(raw, TAG)).toBeNull();
  });

  it("refuses a release whose own tag isn't a release tag", () => {
    expect(
      parseManifest(apkManifest({ tag: "apk-beta" }), "apk-beta"),
    ).toBeNull();
  });
});

describe("compareVersions", () => {
  it.each([
    ["1.27.0", "1.26.0", 1],
    ["1.26.0", "1.27.0", -1],
    ["1.10.0", "1.9.0", 1],
    ["2.0.0", "1.99.99", 1],
    ["1.26.0", "1.26.0", 0],
    ["1.26.0-beta.1", "1.26.0", -1],
    ["1.26.0", "1.26.0-beta.1", 1],
    ["1.26.0-beta.2", "1.26.0-beta.10", -1],
    ["1.26.0-beta", "1.26.0-beta.1", -1],
    ["1.26.0-alpha.1", "1.26.0-beta.1", -1],
    ["1.26.0-1", "1.26.0-beta", -1],
  ])("%s vs %s → %i", (a, b, sign) => {
    expect(compareVersions(a, b)).toBe(sign);
  });
});

describe("versionOfTag / apkVersionOf", () => {
  it("reads the version out of a release tag, nothing else", () => {
    expect(versionOfTag("metri-v1.26.0")).toBe("1.26.0");
    expect(versionOfTag("metri-v1.26.0-beta.1")).toBe("1.26.0-beta.1");
    expect(versionOfTag("v1.26.0")).toBeNull();
  });

  it("names an OTA release's APK after the release it rides on", () => {
    expect(apkVersionOf({ version: "1.27.0", apkTag: "metri-v1.26.0" })).toBe(
      "1.26.0",
    );
    expect(apkVersionOf({ version: "1.26.0", apkTag: "metri-v1.26.0" })).toBe(
      "1.26.0",
    );
  });
});
