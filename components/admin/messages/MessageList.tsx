"use client";

import { useState, useTransition } from "react";

import {
  type Answer,
  continueMessage,
  deleteMessage,
  stopMessage,
} from "@/app/admin/messages/actions";
import { answerOf, refusalToast } from "@/components/admin/messages/answers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { messageLocales, type MessageStatus } from "@/lib/messages/model";
import type { StoredMessage } from "@/lib/messages/store";
import {
  audienceText,
  isDueToday,
  runText,
  triggerText,
} from "@/lib/messages/words";

type Item = StoredMessage & { sent: number };

const STATUS: Record<
  MessageStatus,
  { label: string; variant: "default" | "outline" | "solid" }
> = {
  draft: { label: "Draft", variant: "outline" },
  active: { label: "On", variant: "default" },
  sent: { label: "Sent", variant: "solid" },
};

const subjectOf = (message: Item) =>
  message.content[messageLocales(message.audience)[0]].subject || "No subject";

const MessageRow = ({
  message,
  today,
  onEdit,
  onCopy,
}: {
  message: Item;
  today: string;
  onEdit: () => void;
  onCopy: () => void;
}) => {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [running, setRunning] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const status = STATUS[message.status];

  const act = <T,>(
    name: string,
    call: () => Promise<Answer<T>>,
    done: (answer: T) => string,
  ) => {
    setRunning(name);
    startTransition(async () => {
      const answer = await answerOf(call());
      setDeleting(false);
      if (answer.ok) toast({ title: done(answer), variant: "success" });
      else toast(refusalToast("Nothing changed", answer));
    });
  };
  const loading = (name: string) => pending && running === name;

  return (
    <li className="flex min-w-0 flex-col gap-4 rounded-card border border-ink-600 bg-ink-800 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Badge variant={status.variant}>{status.label}</Badge>
          <h3 className="min-w-0 font-semibold break-words text-ink-50">
            {subjectOf(message)}
          </h3>
        </div>
        <p className="mt-2 text-sm text-ink-300">
          {triggerText(message, today)} · {audienceText(message.audience)}
          {message.sent > 0 && (
            <>
              {" · "}
              <span className="font-mono text-ink-50">{message.sent}</span> sent
            </>
          )}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {message.status === "draft" && (
          <Button size="sm" variant="secondary" onClick={onEdit}>
            Edit
          </Button>
        )}
        {isDueToday(message, today) && (
          <Button
            size="sm"
            variant="brand"
            disabled={pending}
            loading={loading("continue")}
            onClick={() =>
              act(
                "continue",
                () => continueMessage(message.id),
                ({ run }) => runText(run),
              )
            }
          >
            Run now
          </Button>
        )}
        {message.status === "active" && (
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            loading={loading("stop")}
            onClick={() =>
              act(
                "stop",
                () => stopMessage(message.id),
                () => "Stopped: it is a draft again",
              )
            }
          >
            Stop
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={onCopy}>
          Copy
        </Button>
        {message.status !== "active" && (
          <Button size="sm" variant="ghost" onClick={() => setDeleting(true)}>
            Delete
          </Button>
        )}
      </div>

      <Dialog
        open={deleting}
        onOpenChange={(next) => {
          if (!pending) setDeleting(next);
        }}
      >
        <DialogContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <DialogTitle>Delete this message?</DialogTitle>
            <DialogDescription>
              “{subjectOf(message)}” and the record of who got it go for good.
              Emails already sent stay in their inboxes.
            </DialogDescription>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => setDeleting(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              variant="destructive"
              loading={loading("delete")}
              onClick={() =>
                act(
                  "delete",
                  () => deleteMessage(message.id),
                  () => "Message deleted",
                )
              }
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </li>
  );
};

/** Every message: what it says, when and to whom it goes, how many it has
 * sent, and what can be done with it in its state. */
export const MessageList = ({
  messages,
  today,
  onEdit,
  onCopy,
}: {
  messages: Item[];
  today: string;
  onEdit: (message: Item) => void;
  onCopy: (message: Item) => void;
}) => (
  <section className="min-w-0">
    <h2 className="text-base font-semibold text-ink-100">Messages</h2>
    <p className="mt-1 max-w-2xl text-sm text-ink-400">
      One that is on goes out on its day by itself. Stop it to change it; nobody
      who already has it gets it again.
    </p>
    {messages.length === 0 ? (
      <p className="mt-4 rounded-card border border-dashed border-ink-600 p-6 text-sm text-ink-400">
        No messages yet. Pick a template above to write the first one.
      </p>
    ) : (
      <ul className="mt-4 grid grid-cols-1 gap-3">
        {messages.map((message) => (
          <MessageRow
            key={message.id}
            message={message}
            today={today}
            onEdit={() => onEdit(message)}
            onCopy={() => onCopy(message)}
          />
        ))}
      </ul>
    )}
  </section>
);
