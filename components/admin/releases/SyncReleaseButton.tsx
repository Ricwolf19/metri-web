"use client";

import { useId, useState, useTransition } from "react";

import { syncRelease } from "@/app/admin/releases/actions";
import { RefreshIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import {
  type SyncReleaseResult,
  syncOutcomeToast,
} from "@/lib/releases/sync-outcome";

/**
 * "Sync and send" for one release, behind a confirmation: it emails people.
 * The server re-checks everything (admin, tag, files, release.json); the
 * client only reads as unavailable, with its reason, where a run would be
 * refused anyway. The outcome is a toast, and the action refreshes the
 * board in the same response.
 */
export const SyncReleaseButton = ({
  tag,
  version,
  blocked,
  sent,
  newerServed,
}: {
  tag: string;
  version: string;
  /** Why a run would be refused now (`syncBlocker`); null = enabled. */
  blocked: string | null;
  /** Its email already went out: a run only stores the release again. */
  sent: boolean;
  /** A newer version the site already serves, if any. */
  newerServed: string | null;
}) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const reasonId = useId();

  const confirm = () => {
    startTransition(async () => {
      const result: SyncReleaseResult = await syncRelease(tag).catch(
        () => ({ ok: false, reason: "failed" }) as const,
      );
      setOpen(false);
      toast(syncOutcomeToast(version, result));
    });
  };

  const points = sent
    ? [
        "Its email already went out, so nobody is emailed again: this only stores the release from GitHub once more.",
      ]
    : [
        "Emails go only to accounts that haven't received this release's email: verified, with release emails on, and signed up before it was published.",
        "If an earlier run stopped partway, this resumes after the last batch that went out, so nobody gets it twice.",
      ];

  return (
    <div className="flex min-w-0 shrink-0 flex-col items-stretch gap-1.5 sm:items-end">
      <Button
        type="button"
        size="sm"
        variant={blocked || sent ? "outline" : "brand"}
        disabled={Boolean(blocked)}
        loading={pending}
        aria-describedby={blocked ? reasonId : undefined}
        onClick={() => setOpen(true)}
      >
        <RefreshIcon size={16} />
        Sync and send
        <span className="sr-only"> {version}</span>
      </Button>
      {blocked ? (
        <p
          id={reasonId}
          className="text-xs text-ink-400 sm:max-w-64 sm:text-right"
        >
          {blocked}
        </p>
      ) : null}

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!pending) setOpen(next);
        }}
      >
        <DialogContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <DialogTitle>
              Sync and send <span className="font-mono">{version}</span>?
            </DialogTitle>
            <DialogDescription>
              This runs the release webhook&apos;s own step for{" "}
              <span className="font-mono break-all">{tag}</span>: it reads the
              release from GitHub again, checks release.json, stores the release
              (the site serves the newest one stored) and sends its announcement
              email.
            </DialogDescription>
          </div>

          <ul className="space-y-1.5 text-sm text-ink-300">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand" />
                {point}
              </li>
            ))}
            {newerServed && !sent ? (
              <li className="flex items-start gap-2 text-flame">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-flame" />
                <span>
                  The site already serves{" "}
                  <span className="font-mono">{newerServed}</span>, so this
                  email announces an older version.
                </span>
              </li>
            ) : null}
          </ul>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="brand"
              size="sm"
              loading={pending}
              onClick={confirm}
            >
              {sent ? "Sync again" : "Sync and send"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
