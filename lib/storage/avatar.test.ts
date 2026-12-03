import {
  DeleteObjectCommand,
  HeadObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  avatarPublicBase,
  findStoredAvatar,
  removeAvatar,
  removeAvatars,
  uploadedPicture,
} from "./avatar";

/**
 * The uploaded photo as a bucket object, against a stubbed S3 client: found
 * by the account's own key, removed by it, and never a failure that escapes.
 */

const BASE = "https://f004.backblazeb2.com/file/metri-test";

const { state, log } = vi.hoisted(() => ({
  state: { on: true },
  log: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

vi.mock("@/lib/storage/config", () => ({
  get B2_CONFIG() {
    return state.on
      ? {
          keyId: "key-id",
          applicationKey: "app-key",
          bucket: "metri-test",
          endpoint: "https://s3.us-west-004.backblazeb2.com",
          region: "us-west-004",
          publicUrl: "https://f004.backblazeb2.com/file/metri-test",
        }
      : null;
  },
}));
vi.mock("@/lib/log/logger", () => ({ event: log }));

const send = vi.spyOn(S3Client.prototype, "send");

const sent = () =>
  send.mock.calls.map(([command]) => command as { input: unknown });

beforeEach(() => {
  state.on = true;
  send.mockReset();
  log.info.mockReset();
  log.warn.mockReset();
  log.error.mockReset();
});

afterEach(() => {
  state.on = true;
});

describe("findStoredAvatar", () => {
  it("asks the bucket for the account's own key, and builds its URL", async () => {
    send.mockResolvedValueOnce({
      Metadata: { sha256: "0123456789abcdef0123456789abcdef" },
    } as never);
    expect(await findStoredAvatar("u1")).toBe(
      `${BASE}/avatars/u1/avatar?v=0123456789abcdef`,
    );
    const [command] = sent();
    expect(command).toBeInstanceOf(HeadObjectCommand);
    expect(command.input).toEqual({
      Bucket: "metri-test",
      Key: "avatars/u1/avatar",
    });
  });

  it("versions the URL by the ETag when the object has no checksum", async () => {
    send.mockResolvedValueOnce({ ETag: '"9f86d081884c7d65"' } as never);
    expect(await findStoredAvatar("u1")).toBe(
      `${BASE}/avatars/u1/avatar?v=9f86d081884c7d65`,
    );
  });

  it("is null when there is none, quietly", async () => {
    send.mockRejectedValueOnce(
      Object.assign(new Error("NotFound"), {
        name: "NotFound",
        $metadata: { httpStatusCode: 404 },
      }),
    );
    expect(await findStoredAvatar("u1")).toBeNull();
    expect(log.warn).not.toHaveBeenCalled();
  });

  it("is null, and logged, when the bucket doesn't answer", async () => {
    send.mockRejectedValueOnce(new Error("socket hang up"));
    expect(await findStoredAvatar("u1")).toBeNull();
    expect(log.warn).toHaveBeenCalledWith(
      "storage.avatar.lookup-failed",
      expect.objectContaining({ userId: "u1" }),
    );
  });
});

describe("uploadedPicture", () => {
  it("is the stored image itself when it is the upload, without asking", async () => {
    const image = `${BASE}/avatars/u1/avatar?v=abc`;
    expect(await uploadedPicture("u1", image)).toEqual({ url: image });
    expect(send).not.toHaveBeenCalled();
  });

  it("asks the bucket while another photo is in use", async () => {
    send.mockResolvedValueOnce({ Metadata: { sha256: "feedface" } } as never);
    expect(
      await uploadedPicture("u1", "https://avatars.githubusercontent.com/u/1"),
    ).toEqual({ url: `${BASE}/avatars/u1/avatar?v=feedface` });
  });

  it("is off without the B2 variables", async () => {
    state.on = false;
    expect(await uploadedPicture("u1", null)).toBeNull();
    expect(avatarPublicBase()).toBeNull();
    expect(send).not.toHaveBeenCalled();
  });
});

describe("removeAvatar", () => {
  it("deletes the account's own key", async () => {
    send.mockResolvedValueOnce({} as never);
    expect(await removeAvatar("u1")).toBe(true);
    const [command] = sent();
    expect(command).toBeInstanceOf(DeleteObjectCommand);
    expect(command.input).toEqual({
      Bucket: "metri-test",
      Key: "avatars/u1/avatar",
    });
    expect(log.info).toHaveBeenCalledWith("storage.avatar.removed", {
      userId: "u1",
    });
  });

  it("gives the bucket a deadline, so a hang never holds up a deletion", async () => {
    send.mockResolvedValueOnce({} as never);
    await removeAvatar("u1");
    expect(send.mock.calls[0]?.[1]).toEqual({
      abortSignal: expect.any(AbortSignal),
    });
  });

  it("never throws: a failure is logged and reported", async () => {
    send.mockRejectedValueOnce(new Error("AccessDenied"));
    expect(await removeAvatar("u1")).toBe(false);
    expect(log.error).toHaveBeenCalledWith(
      "storage.avatar.remove-failed",
      expect.objectContaining({ userId: "u1", error: expect.any(Error) }),
    );
  });

  it("does nothing without the B2 variables", async () => {
    state.on = false;
    expect(await removeAvatar("u1")).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });
});

describe("removeAvatars", () => {
  it("deletes each account's key, logs once, and counts the failures", async () => {
    send.mockImplementation((async (command: { input: { Key: string } }) => {
      if (command.input.Key === "avatars/u2/avatar") throw new Error("503");
      return {};
    }) as never);
    expect(await removeAvatars(["u1", "u2", "u3"])).toEqual({ failed: 1 });
    expect(
      sent()
        .map((c) => (c.input as { Key: string }).Key)
        .sort(),
    ).toEqual(["avatars/u1/avatar", "avatars/u2/avatar", "avatars/u3/avatar"]);
    expect(log.error).toHaveBeenCalledTimes(1);
    expect(log.error).toHaveBeenCalledWith(
      "storage.avatar.bulk-removed",
      expect.objectContaining({ count: 3, failed: 1, failedIds: ["u2"] }),
    );
  });

  it("asks nothing for no accounts", async () => {
    expect(await removeAvatars([])).toEqual({ failed: 0 });
    expect(send).not.toHaveBeenCalled();
  });
});
