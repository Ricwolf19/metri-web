"use client";

import { useId, useState, useTransition } from "react";

import { resumeReleaseEmail } from "@/app/admin/releases/actions";
import { MailIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import {
  type ResumeEmailResult,
  resumeOutcomeToast,
} from "@/lib/releases/resume-outcome";

const POINTS = [
  "Only accounts that haven't received this release's email get it: verified, with release emails on, and signed up before it was published.",
  "If an earlier run stopped partway, this picks up after the last batch that went out, so nobody gets it twice.",
  "It sends only while this is GitHub's newest release and its version is above every one already emailed.",
];

/**
 * "Resume email" for one release, behind a confirmation: it emails people.
 * The server re-checks everything (admin, tag, release.json, the guard); the
 * client only reads as unavailable, with its reason, where a run would be
 * refused or held anyway. The outcome is a toast, and the action refreshes
 * the board in the same response.
 */
export const ResumeEmailButton = ({
  tag,
  version,
  blocked,
}: {
  tag: string;
  version: string;
  /** Why a run would be refused or held now (`resumeBlocker`); null =
   * enabled. */
  blocked: string | null;
}) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const reasonId = useId();

  const confirm = () => {
    startTransition(async () => {
      const result: ResumeEmailResult = await resumeReleaseEmail(tag).catch(
        () => ({ ok: false, reason: "failed" }) as const,
      );
      setOpen(false);
      toast(resumeOutcomeToast(version, result));
    });
  };

  return (
    <div className="flex min-w-0 shrink-0 flex-col items-stretch gap-1.5 sm:items-end">
      <Button
        type="button"
        size="sm"
        variant={blocked ? "outline" : "brand"}
        disabled={Boolean(blocked)}
        loading={pending}
        aria-describedby={blocked ? reasonId : undefined}
        onClick={() => setOpen(true)}
      >
        <MailIcon size={16} />
        Resume email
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
              Resume <span className="font-mono">{version}</span>&apos;s email?
            </DialogTitle>
            <DialogDescription>
              This runs the release webhook&apos;s own step for{" "}
              <span className="font-mono break-all">{tag}</span>: it reads the
              release from GitHub again, checks release.json, stores the release
              and sends its email to whoever hasn&apos;t got it yet.
            </DialogDescription>
          </div>

          <ul className="space-y-1.5 text-sm text-ink-300">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand" />
                {point}
              </li>
            ))}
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
              Resume email
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
