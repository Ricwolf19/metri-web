import { describe, expect, it } from "vitest";

import { isAdminPath, isAuthPath, isChromelessPath } from "./routes";

// The root layout's header, footer and search corner all key off these: a
// chromeless page renders none of them (the admin shell brings its own
// sidebar), every other page gets the public chrome.
describe("chromeless paths", () => {
  it("covers the admin area and nothing that only starts like it", () => {
    for (const path of ["/admin", "/admin/users", "/admin/users/abc"]) {
      expect(isAdminPath(path)).toBe(true);
      expect(isChromelessPath(path)).toBe(true);
    }
    for (const path of ["/administrator", "/es/admin", "/", "/about"]) {
      expect(isAdminPath(path)).toBe(false);
    }
  });

  it("covers the auth screens in both languages", () => {
    for (const path of ["/sign-in", "/es/iniciar-sesion", "/reset-password"]) {
      expect(isAuthPath(path)).toBe(true);
      expect(isChromelessPath(path)).toBe(true);
    }
  });

  it("keeps the public chrome on public pages", () => {
    for (const path of ["/", "/es", "/download", "/docs", "/administrator"]) {
      expect(isChromelessPath(path)).toBe(false);
    }
  });
});
