import { describe, expect, it } from "vitest";

import {
  LAUNCH_CHECKLIST,
  LAUNCH_PHASES,
  launchPhase,
  SOCIAL_CHANNELS,
} from "./plan";

describe("the social plan", () => {
  it("lists each channel once, in set-up order", () => {
    const ids = SOCIAL_CHANNELS.map((channel) => channel.id);
    expect(new Set(ids).size).toBe(ids.length);
    const priorities = SOCIAL_CHANNELS.map((channel) => channel.priority);
    expect(priorities).toEqual([...priorities].sort());
  });

  it("gives every launch phase its steps", () => {
    for (const phase of LAUNCH_PHASES)
      expect(LAUNCH_CHECKLIST[phase.id].length, phase.id).toBeGreaterThan(0);
  });

  it("reaches launch day only once the app is live", () => {
    expect(launchPhase("development")).toBe("before");
    expect(launchPhase("beta")).toBe("before");
    expect(launchPhase("live")).toBe("launch");
  });
});
