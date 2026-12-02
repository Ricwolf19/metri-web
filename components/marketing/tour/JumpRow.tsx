"use client";

import { type Ref, useLayoutEffect, useRef } from "react";

import { GLIDE } from "@/components/marketing/tour/live";
import { FADE_X, MockChip } from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/** A tab's jump row (`SectionJump`): its sections' names in page order (a
 * module constant), and the one being read, lit while the row is pinned
 * (null at rest). */
export type MockJump = {
  items: readonly TranslationKey[];
  active: number | null;
};

/**
 * A tab's sections as a row of chips (`JumpRow`): a tap scrolls to that
 * section. In flow under the tab's title it lights nothing; pinned, it is
 * `PinnedJumpRow`.
 */
export const JumpRow = ({
  items,
  active = null,
  instant,
  ref,
}: {
  items: readonly TranslationKey[];
  active?: number | null;
  instant: boolean;
  ref?: Ref<HTMLDivElement>;
}) => {
  const t = useT();
  return (
    <div
      ref={ref}
      className="overflow-hidden px-3.5 py-[5px]"
      style={{ maskImage: FADE_X }}
    >
      <div className={cn("relative flex w-max gap-1.5", !instant && GLIDE)}>
        {items.map((key, i) => (
          <MockChip
            key={key}
            label={t(key)}
            active={i === active}
            instant={instant}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * The row pinned at the top once the title has scrolled away: the chip of
 * the section being read lit and glided into view, as the app's `ScrollRow`
 * keeps it.
 */
export const PinnedJumpRow = ({
  items,
  active,
  instant,
}: {
  items: readonly TranslationKey[];
  active: number | null;
  instant: boolean;
}) => {
  const row = useRef<HTMLDivElement>(null);

  // How far the chips slide so the lit one sits in view: its centre on the
  // row's, clamped to the row's ends. Layout, read after the chips are laid
  // out and again when the row or its chips resize (the phone's width, the
  // font landing), never through state.
  useLayoutEffect(() => {
    const box = row.current;
    const strip = box?.firstElementChild as HTMLElement | null;
    if (!box || !strip) return;
    const center = () => {
      const chip =
        active === null ? null : (strip.children[active] as HTMLElement | null);
      const pad = parseFloat(getComputedStyle(box).paddingLeft) || 0;
      const inner = box.clientWidth - 2 * pad;
      const room = Math.max(0, strip.offsetWidth - inner);
      const x = chip
        ? Math.min(
            room,
            Math.max(0, chip.offsetLeft + chip.offsetWidth / 2 - inner / 2),
          )
        : 0;
      strip.style.transform = x > 0 ? `translateX(${-x}px)` : "";
    };
    center();
    const resize = new ResizeObserver(center);
    resize.observe(box);
    resize.observe(strip);
    return () => resize.disconnect();
  }, [active]);

  return <JumpRow ref={row} items={items} active={active} instant={instant} />;
};
