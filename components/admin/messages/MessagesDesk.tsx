"use client";

import { useRef, useState } from "react";

import { MessageForm } from "@/components/admin/messages/MessageForm";
import { MessageList } from "@/components/admin/messages/MessageList";
import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { MessageInput } from "@/lib/messages/model";
import type { StoredMessage } from "@/lib/messages/store";
import { MESSAGE_TEMPLATES } from "@/lib/messages/templates";
import { RUN_TIME } from "@/lib/messages/words";

type Open = {
  /** Remounts the form for each message opened. */
  key: string;
  id: string | null;
  message: MessageInput;
};

/**
 * The messages desk: the templates a new one starts from, the form for the
 * one that is open, then every message with what it is doing. One form at a
 * time, opened by a template, by "Edit" or by "Copy".
 */
export const MessagesDesk = ({
  messages,
  readers,
  today,
}: {
  messages: (StoredMessage & { sent: number })[];
  /** Accounts with Metri's news on. */
  readers: number;
  today: string;
}) => {
  const [open, setOpen] = useState<Open | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const openForm = (id: string | null, message: MessageInput) => {
    setOpen({ key: crypto.randomUUID(), id, message });
    requestAnimationFrame(() =>
      formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }),
    );
  };

  return (
    <div className="space-y-10">
      <p className="text-sm text-ink-300">
        <span className="font-mono text-ink-50">{readers}</span>{" "}
        {readers === 1 ? "account wants" : "accounts want"} the news, and only
        they can get a message, whatever its audience. It is off until each
        person turns it on: their account page asks once, and the switch is
        under Notifications. Scheduled messages go out {RUN_TIME}.
      </p>

      <section className="min-w-0">
        <h2 className="text-base font-semibold text-ink-100">New message</h2>
        <p className="mt-1 text-sm text-ink-400">
          Start from a template; every word is yours to change.
        </p>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {MESSAGE_TEMPLATES.map((template) => (
            <li key={template.id}>
              <button
                type="button"
                onClick={() => openForm(null, template.message)}
                className="flex h-full w-full items-start gap-3 rounded-card border border-ink-600 bg-ink-800 p-4 text-left transition-colors hover:border-brand/40 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
              >
                <PlusIcon size={16} className="mt-0.5 shrink-0 text-brand" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink-50">
                    {template.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-400">
                    {template.hint}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div ref={formRef} className="scroll-mt-20">
        {open && (
          <section className="min-w-0">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-ink-100">
                {open.id ? "Edit the draft" : "Write it"}
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setOpen(null)}
              >
                Close
              </Button>
            </div>
            <MessageForm
              key={open.key}
              id={open.id}
              message={open.message}
              today={today}
              onStarted={() => setOpen(null)}
            />
          </section>
        )}
      </div>

      <MessageList
        messages={messages}
        today={today}
        onEdit={(message) => openForm(message.id, message)}
        onCopy={(message) => openForm(null, message)}
      />
    </div>
  );
};
