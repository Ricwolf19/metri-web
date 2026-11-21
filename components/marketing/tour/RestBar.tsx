"use client";

import { CheckIcon, TimerIcon, XIcon } from "@/components/icons";
import { FADE_X } from "@/components/marketing/tour/mock-ui";
import { MockClock } from "@/components/marketing/tour/MockClock";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The app's shortcuts, laid out like a number line around its seam
 * (`RestTimer`): reductions grey on the left, extensions lime on the right.
 * Numbers and units read the same in both languages. */
const REDUCE = ["−3 min", "−2 min", "−1 min", "−30 s"];
const EXTEND = ["+30 s", "+1 min", "+2 min", "+3 min", "+4 min", "+5 min"];

const Shift = ({ label, extend }: { label: string; extend: boolean }) => (
  <span
    className={cn(
      "flex min-h-[26px] shrink-0 items-center rounded-[6px] border px-2.5 text-[10px] font-semibold whitespace-nowrap tabular-nums",
      extend
        ? "border-brand/30 bg-brand/10 text-brand"
        : "border-ink-700 bg-ink-800 text-ink-300",
    )}
  >
    {label}
  </span>
);

/**
 * The rest bar the workout pins at the bottom while a rest runs (the app's
 * `RestTimer`; a bar, never a ring): timer icon, "Rest", the countdown in
 * lime, the Skip pill, and the ± strip opening on its seam. At zero the
 * border turns solid, the countdown goes, and the pill fills lime:
 * "Rest over · Ready ✓".
 *
 * `shown` slides it up from the bottom edge (the strip settles onto its seam
 * just after), `left` is the countdown in seconds, `landing` draws the Ready
 * check in, and `instant` drops every transition (the loop's seam).
 */
export const RestBar = ({
  shown,
  left,
  landing,
  instant,
}: {
  shown: boolean;
  left: number;
  landing: boolean;
  instant: boolean;
}) => {
  const t = useT();
  const over = shown && left === 0;
  const fade = !instant && "transition-colors duration-300";
  return (
    // The app lays the bar out under the scroll view, on the screen's own
    // fill, so the content above never shows through its margin.
    <div
      className={cn(
        "absolute inset-x-0 bottom-0 bg-ink-900 px-3.5 pt-2 pb-2",
        !instant && "transition-[translate,opacity] duration-300 ease-out",
        shown ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
      )}
    >
      <div
        className={cn(
          "rounded-[7px] border bg-ink-800 px-2.5 py-[11px]",
          over ? "border-brand" : "border-brand/30",
          fade,
        )}
      >
        <div className="flex min-h-[26px] items-center justify-between gap-1.5">
          <span className="flex min-w-0 items-center gap-1 text-brand">
            <TimerIcon size={15} className="shrink-0" />
            <span className="truncate text-[11px] leading-[14px] font-semibold">
              {t(over ? "tour.mock.train.restOver" : "tour.mock.train.rest")}
            </span>
          </span>
          {!over && (
            <span className="shrink-0 text-[20px] leading-[26px] font-bold text-brand">
              <MockClock seconds={left} trend={-1} animated={!instant} />
            </span>
          )}
          <span
            className={cn(
              "flex min-h-[26px] shrink-0 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold",
              over ? "bg-brand text-brand-contrast" : "bg-brand/15 text-brand",
              fade,
            )}
          >
            {t(over ? "tour.mock.train.ready" : "tour.mock.train.skip")}
            {over ? (
              <CheckIcon
                size={12}
                strokeWidth={2.4}
                className={cn(landing && "animate-check-in")}
              />
            ) : (
              <XIcon size={12} />
            )}
          </span>
        </div>

        <div className="mt-2 overflow-hidden" style={{ maskImage: FADE_X }}>
          {/* Two equal halves around the seam keep it centred, as the
              app's strip opens; each half clips what runs past it. */}
          <div
            className={cn(
              "flex items-center",
              !instant &&
                "transition-transform delay-150 duration-500 ease-out",
              !shown && "translate-x-4",
            )}
          >
            <span className="flex min-w-0 flex-1 basis-0 justify-end gap-1.5 overflow-hidden">
              {REDUCE.map((label) => (
                <Shift key={label} label={label} extend={false} />
              ))}
            </span>
            <span className="mx-1.5 h-[22px] w-px shrink-0 bg-ink-600" />
            <span className="flex min-w-0 flex-1 basis-0 gap-1.5 overflow-hidden">
              {EXTEND.map((label) => (
                <Shift key={label} label={label} extend />
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
