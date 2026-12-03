import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { UserSignal } from "@/lib/lists/user-facts";

/**
 * An account's signals as chips, each with its hint in a tooltip (hover or
 * keyboard focus). Hints, never verdicts: the hint says what else looks the
 * same. A touch screen has no hover, so the user's page prints every hint in
 * full (`UserDetail`); the tooltip is never the only way to read one.
 */
export const SignalChips = ({ signals }: { signals: UserSignal[] }) =>
  signals.length ? (
    <span className="flex min-w-0 flex-wrap gap-1">
      {signals.map((signal) => (
        <Tooltip key={signal.id}>
          <TooltipTrigger asChild>
            <span
              // Focusable, so a keyboard reaches the hint too.
              tabIndex={0}
              className="inline-block max-w-full truncate rounded-full border border-flame/30 bg-flame/5 px-2 py-px align-middle text-xs leading-4 text-flame focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
            >
              {signal.label}
            </span>
          </TooltipTrigger>
          <TooltipContent>{signal.hint}</TooltipContent>
        </Tooltip>
      ))}
    </span>
  ) : (
    <span className="text-xs text-ink-500">None</span>
  );
