import { describe, expect, it } from "vitest";

import {
  choosePicture,
  currentPictureSource,
  githubAvatarUrl,
  googlePictureFromIdToken,
  type LinkedAccount,
  pictureAfterUnlink,
  pictureOptions,
  pictureSourceOf,
} from "./picture";

/** An unsigned JWT with these claims: only the payload is ever read. */
const idToken = (claims: Record<string, unknown>) =>
  [
    Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString(
      "base64url",
    ),
    Buffer.from(JSON.stringify(claims)).toString("base64url"),
    "signature",
  ].join(".");

const GOOGLE_PHOTO = "https://lh3.googleusercontent.com/a/ACg8ocKtest=s96-c";
const GITHUB_PHOTO = "https://avatars.githubusercontent.com/u/583231?v=4";

const github: LinkedAccount = {
  providerId: "github",
  accountId: "583231",
  idToken: null,
};
const google: LinkedAccount = {
  providerId: "google",
  accountId: "109876543210987654321",
  idToken: idToken({ sub: "109876543210987654321", picture: GOOGLE_PHOTO }),
};
const credential: LinkedAccount = {
  providerId: "credential",
  accountId: "u1",
  idToken: null,
};

describe("githubAvatarUrl", () => {
  it("is GitHub's avatar_url for the numeric user id Better Auth stores", () => {
    expect(githubAvatarUrl("583231")).toBe(GITHUB_PHOTO);
  });

  it("refuses an id that isn't numeric", () => {
    expect(githubAvatarUrl("octocat")).toBeNull();
    expect(githubAvatarUrl("1/../../evil")).toBeNull();
    expect(githubAvatarUrl("")).toBeNull();
  });
});

describe("googlePictureFromIdToken", () => {
  it("reads the picture claim without a network call", () => {
    expect(googlePictureFromIdToken(google.idToken)).toBe(GOOGLE_PHOTO);
  });

  it("decodes a payload with non-ASCII claims", () => {
    const token = idToken({ name: "José Peña", picture: GOOGLE_PHOTO });
    expect(googlePictureFromIdToken(token)).toBe(GOOGLE_PHOTO);
  });

  it("takes only an https Google photo URL", () => {
    expect(
      googlePictureFromIdToken(
        idToken({ picture: "https://evil.example/me.png" }),
      ),
    ).toBeNull();
    expect(
      googlePictureFromIdToken(
        idToken({ picture: "http://lh3.googleusercontent.com/a/x" }),
      ),
    ).toBeNull();
    expect(
      googlePictureFromIdToken(
        idToken({ picture: "https://googleusercontent.com.evil.example/x" }),
      ),
    ).toBeNull();
  });

  it("is null without a token, a picture or a readable payload", () => {
    expect(googlePictureFromIdToken(null)).toBeNull();
    expect(googlePictureFromIdToken(idToken({ sub: "1" }))).toBeNull();
    expect(googlePictureFromIdToken("not-a-jwt")).toBeNull();
    expect(googlePictureFromIdToken("a.%%%.c")).toBeNull();
  });
});

describe("pictureSourceOf", () => {
  it("names the source by host", () => {
    expect(pictureSourceOf(GITHUB_PHOTO)).toBe("github");
    expect(pictureSourceOf(GOOGLE_PHOTO)).toBe("google");
    expect(pictureSourceOf(null)).toBe("none");
    expect(pictureSourceOf("")).toBe("none");
  });

  it("is null for a URL no provider serves", () => {
    expect(pictureSourceOf("https://cdn.example.com/me.png")).toBeNull();
    expect(pictureSourceOf("not a url")).toBeNull();
  });
});

describe("pictureOptions", () => {
  it("offers each linked provider's photo, then none", () => {
    expect(pictureOptions([credential, google, github], null)).toEqual([
      { source: "google", url: GOOGLE_PHOTO },
      { source: "github", url: GITHUB_PHOTO },
      { source: "none", url: null },
    ]);
  });

  it("never offers a provider that isn't linked", () => {
    expect(pictureOptions([github], GOOGLE_PHOTO)).toEqual([
      { source: "github", url: GITHUB_PHOTO },
      { source: "none", url: null },
    ]);
    expect(pictureOptions([credential], null)).toEqual([
      { source: "none", url: null },
    ]);
  });

  it("falls back to the stored Google photo when no id token was kept", () => {
    const linked = { ...google, idToken: null };
    expect(pictureOptions([linked], GOOGLE_PHOTO)).toEqual([
      { source: "google", url: GOOGLE_PHOTO },
      { source: "none", url: null },
    ]);
    // …but never to another provider's photo.
    expect(pictureOptions([linked], GITHUB_PHOTO)).toEqual([
      { source: "none", url: null },
    ]);
  });
});

describe("currentPictureSource", () => {
  const options = pictureOptions([google, github], null);

  it("matches the stored image to an option by host", () => {
    expect(currentPictureSource(GITHUB_PHOTO, options)).toBe("github");
    expect(currentPictureSource(GOOGLE_PHOTO, options)).toBe("google");
    expect(currentPictureSource(null, options)).toBe("none");
  });

  it("is null when the photo matches no option on offer", () => {
    expect(
      currentPictureSource("https://cdn.example.com/me.png", options),
    ).toBeNull();
    expect(
      currentPictureSource(GITHUB_PHOTO, pictureOptions([google], null)),
    ).toBeNull();
  });
});

describe("choosePicture", () => {
  const options = pictureOptions([credential, google], null);

  it("resolves a linked source to the server's own URL", () => {
    expect(choosePicture("google", options)).toEqual({
      ok: true,
      source: "google",
      url: GOOGLE_PHOTO,
    });
    expect(choosePicture("none", options)).toEqual({
      ok: true,
      source: "none",
      url: null,
    });
  });

  it("rejects a source the account hasn't linked", () => {
    expect(choosePicture("github", options)).toEqual({
      ok: false,
      reason: "unlinked",
    });
  });

  it("rejects anything that isn't a source, a URL included", () => {
    for (const value of [
      "https://evil.example/me.png",
      GOOGLE_PHOTO,
      "credential",
      "",
      null,
      { source: "google" },
    ]) {
      expect(choosePicture(value, options)).toEqual({
        ok: false,
        reason: "invalid",
      });
    }
  });
});

describe("pictureAfterUnlink", () => {
  it("clears the photo of a provider no longer linked", () => {
    expect(pictureAfterUnlink(GITHUB_PHOTO, ["google", "credential"])).toBe(
      null,
    );
    expect(pictureAfterUnlink(GOOGLE_PHOTO, ["github"])).toBe(null);
  });

  it("keeps a photo whose provider is still linked", () => {
    expect(pictureAfterUnlink(GOOGLE_PHOTO, ["google"])).toBe(GOOGLE_PHOTO);
    expect(pictureAfterUnlink(GITHUB_PHOTO, ["github", "credential"])).toBe(
      GITHUB_PHOTO,
    );
  });

  it("leaves no photo, and a photo from elsewhere, alone", () => {
    expect(pictureAfterUnlink(null, [])).toBeNull();
    const elsewhere = "https://cdn.example.com/me.png";
    expect(pictureAfterUnlink(elsewhere, [])).toBe(elsewhere);
  });
});

describe("the uploaded photo", () => {
  const BASE = "https://f004.backblazeb2.com/file/metri-avatars";
  const UPLOADED = `${BASE}/avatars/u1/avatar?v=0123456789abcdef`;

  it("is the upload by the storage's public URL", () => {
    expect(pictureSourceOf(UPLOADED, BASE)).toBe("upload");
    expect(pictureSourceOf(UPLOADED, `${BASE}/`)).toBe("upload");
  });

  it("is no known source while uploads are off, or under another base", () => {
    expect(pictureSourceOf(UPLOADED)).toBeNull();
    expect(
      pictureSourceOf(UPLOADED, "https://f004.backblazeb2.com/file/other"),
    ).toBeNull();
    // A bucket whose name merely starts the same isn't this one.
    expect(
      pictureSourceOf(
        "https://f004.backblazeb2.com/file/metri-avatars-old/a",
        BASE,
      ),
    ).toBeNull();
    expect(
      pictureSourceOf(
        "https://f004.backblazeb2.com.evil.example/file/metri-avatars/a",
        BASE,
      ),
    ).toBeNull();
    expect(
      pictureSourceOf(UPLOADED.replace("https:", "http:"), BASE),
    ).toBeNull();
  });

  it("leads the options while uploads are on, even before one exists", () => {
    expect(pictureOptions([github], null, { url: null })).toEqual([
      { source: "upload", url: null },
      { source: "github", url: GITHUB_PHOTO },
      { source: "none", url: null },
    ]);
    expect(pictureOptions([], UPLOADED, { url: UPLOADED })[0]).toEqual({
      source: "upload",
      url: UPLOADED,
    });
    // Off: not offered at all.
    expect(pictureOptions([github], null, null).map((o) => o.source)).toEqual([
      "github",
      "none",
    ]);
  });

  it("is the current choice when the stored image is the upload", () => {
    const options = pictureOptions([github], UPLOADED, { url: UPLOADED });
    expect(currentPictureSource(UPLOADED, options, BASE)).toBe("upload");
    expect(currentPictureSource(GITHUB_PHOTO, options, BASE)).toBe("github");
  });

  it("can be picked only once one is stored", () => {
    expect(
      choosePicture("upload", pictureOptions([], null, { url: UPLOADED })),
    ).toEqual({ ok: true, source: "upload", url: UPLOADED });
    expect(
      choosePicture("upload", pictureOptions([], null, { url: null })),
    ).toEqual({ ok: false, reason: "missing" });
    expect(choosePicture("upload", pictureOptions([], null, null))).toEqual({
      ok: false,
      reason: "unlinked",
    });
  });

  it("stays when a provider is unlinked", () => {
    expect(pictureAfterUnlink(UPLOADED, [])).toBe(UPLOADED);
  });
});
