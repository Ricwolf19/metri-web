import { cn } from "@/lib/utils";

/**
 * The controls of a step-by-step flow (the knowledge check, the roadmap's
 * questions): its progress and Back / Next in one bar pinned under the site
 * header. A step's content grows and shrinks as the reader goes (an
 * explanation opens, the next question has more choices), so controls placed
 * after it would land somewhere else on every step and the pointer would have
 * to chase them; up here they hold still, however tall the step below gets.
 * Render them on every step, disabled rather than hidden, so none ever moves.
 * The page background at high opacity, blurred, lets the step scroll under it
 * cleanly.
 *
 * Make it the first child of the flow's root and mark that root `data-flow`:
 * `globals.css` then keeps any control in the flow clear of header and bar
 * when it takes focus. On a new step, `rewindFlow` brings the step's top back
 * into view.
 */
export const FlowBar = ({
  ref,
  className,
  children,
}: {
  ref?: React.Ref<HTMLDivElement>;
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    ref={ref}
    data-flow-bar
    className={cn(
      "sticky top-16 z-30 flex items-center gap-3 border-b border-ink-600/60 bg-ink-900/95 py-3 backdrop-blur-lg",
      className,
    )}
  >
    {children}
  </div>
);

/**
 * Call when a flow moves to its next step, with the flow's `FlowBar`. If the
 * reader had scrolled down into the last step (the bar is pinned, so the top
 * of the flow is under the header), the page scrolls back to the top of the
 * flow, so the new step is read from its first line instead of from wherever
 * the long one ended.
 */
export const rewindFlow = (bar: HTMLElement | null) => {
  const root = bar?.parentElement;
  if (!bar || !root) return;
  // Unpinned, the bar sits exactly at the top of its flow; pinned, below it.
  const offset =
    root.getBoundingClientRect().top - bar.getBoundingClientRect().top;
  if (offset < -0.5) window.scrollBy({ top: offset });
};
