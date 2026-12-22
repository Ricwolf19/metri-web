import { describe, expect, it } from "vitest";

import {
  isRail,
  isToggleShortcut,
  parseSidebarPref,
  toggledPref,
} from "./shell";

const key = (
  over: Partial<Parameters<typeof isToggleShortcut>[0]> = {},
): Parameters<typeof isToggleShortcut>[0] => ({
  key: "b",
  metaKey: true,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  target: null,
  ...over,
});

describe("the admin sidebar's state", () => {
  it("reads only the two choices from the cookie, else auto", () => {
    expect(parseSidebarPref("collapsed")).toBe("collapsed");
    expect(parseSidebarPref("expanded")).toBe("expanded");
    expect(parseSidebarPref(undefined)).toBe("auto");
    expect(parseSidebarPref("rail")).toBe("auto");
  });

  it("is a rail when collapsed, or on auto below xl", () => {
    expect(isRail("collapsed", true)).toBe(true);
    expect(isRail("expanded", false)).toBe(false);
    expect(isRail("auto", false)).toBe(true);
    expect(isRail("auto", true)).toBe(false);
  });

  it("toggles to the opposite of what is on screen", () => {
    expect(toggledPref(true)).toBe("expanded");
    expect(toggledPref(false)).toBe("collapsed");
  });

  it("toggles on mod+B, never with another modifier", () => {
    expect(isToggleShortcut(key())).toBe(true);
    expect(isToggleShortcut(key({ metaKey: false, ctrlKey: true }))).toBe(true);
    expect(isToggleShortcut(key({ key: "B" }))).toBe(true);
    expect(isToggleShortcut(key({ metaKey: false }))).toBe(false);
    expect(isToggleShortcut(key({ shiftKey: true }))).toBe(false);
    expect(isToggleShortcut(key({ altKey: true }))).toBe(false);
    expect(isToggleShortcut(key({ key: "k" }))).toBe(false);
  });

  it("leaves mod+B to a field being typed in", () => {
    const inField = (closest: string | null) =>
      ({ closest: () => closest }) as unknown as EventTarget;
    expect(isToggleShortcut(key({ target: inField("input") }))).toBe(false);
    expect(isToggleShortcut(key({ target: inField(null) }))).toBe(true);
  });
});
