"use client";

import { createContext, use } from "react";

import { Button } from "@/components/ui/button";

const FlowStartContext = createContext<{ start: () => void } | null>(null);

/**
 * The live end of a step flow's static intro (the knowledge check, the
 * roadmap). The intro is server-rendered, so it is the prerendered HTML and
 * the flow's Suspense fallback; its Start is a `FlowStartButton`, which
 * waits (`Button loading`, at the same size) until the flow has read what the
 * reader already has (the session, a saved plan, a last result) and wraps the
 * intro in a `FlowStart` with `start`. Render `FlowStart` in the same place
 * while loading and once ready, so the intro's DOM is kept, not rebuilt.
 */
export const FlowStart = ({
  start,
  children,
}: {
  /** Absent or null while the flow still reads its state. */
  start?: (() => void) | null;
  children: React.ReactNode;
}) => (
  <FlowStartContext value={start ? { start } : null}>
    {children}
  </FlowStartContext>
);

/** The intro's Start: loading outside a ready `FlowStart`. */
export const FlowStartButton = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  const flow = use(FlowStartContext);
  return (
    <Button
      type="button"
      variant="brand"
      size="lg"
      loading={!flow}
      onClick={flow?.start}
      className={className}
    >
      {children}
    </Button>
  );
};
