import { PauseIcon } from "@/components/icons";
import { SYNC_PAUSED } from "@/lib/sync/paused";
import { cn } from "@/lib/utils";

/**
 * "Sync is temporarily paused for maintenance", beside every offer or view of
 * Premium sync while the bridges are paused (`lib/sync/paused.ts`): a pause glyph
 * and a quiet line, information rather than an alarm. Renders nothing once the
 * switch is off. Takes the translated `label`, so Server and Client Components
 * alike can use it.
 */
export const SyncPausedNote = ({
  label,
  className,
}: {
  label: string;
  className?: string;
}) =>
  SYNC_PAUSED ? (
    <p className={cn("flex items-start gap-2 text-ink-300", className)}>
      <PauseIcon size={14} className="mt-[0.2em] shrink-0 text-ink-400" />
      <span>{label}</span>
    </p>
  ) : null;
