"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import {
  countRecipients,
  previewMessage,
  saveMessage,
  startMessage,
  testMessage,
} from "@/app/admin/messages/actions";
import { answerOf, refusalToast } from "@/components/admin/messages/answers";
import {
  type MessageFields,
  START_LABEL,
  toFields,
  toMessage,
} from "@/components/admin/messages/fields";
import { MessageTarget } from "@/components/admin/messages/MessageTarget";
import { MessageWords } from "@/components/admin/messages/MessageWords";
import { PreviewDialog } from "@/components/admin/messages/PreviewDialog";
import { StartDialog } from "@/components/admin/messages/StartDialog";
import { EyeIcon, MailIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import type { Locale } from "@/lib/i18n/config";
import {
  type MessageInput,
  messageLocales,
  messageProblems,
} from "@/lib/messages/model";
import { runText, triggerText } from "@/lib/messages/words";

type Busy = "preview" | "test" | "check" | "start" | null;

/**
 * One message: its words in each language, when it goes and to whom. Save
 * keeps a draft in any state; the last button switches it on, behind a dialog
 * that says how many accounts it reaches. The server checks it all again.
 */
export const MessageForm = ({
  id: initialId,
  message,
  today,
  onStarted,
}: {
  id: string | null;
  message: MessageInput;
  today: string;
  onStarted: () => void;
}) => {
  const { toast } = useToast();
  const [id, setId] = useState(initialId);
  const [chosen, setLang] = useState<Locale>("en");
  const [busy, setBusy] = useState<Busy>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [reach, setReach] = useState<number | null>(null);
  const {
    control,
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { isDirty, isSubmitting },
  } = useForm<MessageFields>({ defaultValues: toFields(message) });

  const current = toMessage(useWatch({ control }) as MessageFields);
  const locales = messageLocales(current.audience);
  const lang = locales.includes(chosen) ? chosen : locales[0];
  const problems = messageProblems(current, today);

  /** Stores the fields; the draft's id, or null after saying why not. */
  const save = async (fields: MessageFields): Promise<string | null> => {
    const answer = await answerOf(saveMessage(id, toMessage(fields)));
    if (!answer.ok) {
      toast(refusalToast("Not saved", answer));
      return null;
    }
    setId(answer.id);
    reset(fields);
    return answer.id;
  };

  const during = async (name: Busy, run: () => Promise<void>) => {
    setBusy(name);
    await run();
    setBusy(null);
  };

  const showPreview = () =>
    during("preview", async () => {
      const answer = await answerOf(
        previewMessage(toMessage(getValues()), lang),
      );
      if (answer.ok) setPreview(answer.html);
      else toast(refusalToast("No preview", answer));
    });

  const sendMeTest = () =>
    during("test", async () => {
      const answer = await answerOf(testMessage(toMessage(getValues()), lang));
      toast(
        answer.ok
          ? { title: `Test sent to ${answer.to}`, variant: "success" }
          : refusalToast("Test not sent", answer),
      );
    });

  /** Counts who it reaches, then asks. */
  const check = () =>
    during("check", async () => {
      const answer = await answerOf(countRecipients(toMessage(getValues())));
      if (answer.ok) setReach(answer.count);
      else toast(refusalToast("Couldn't count who gets it", answer));
    });

  const start = () =>
    during("start", async () => {
      // A new or changed draft is stored first: the server sends what it holds.
      const saved = isDirty || !id ? await save(getValues()) : id;
      if (!saved) return;
      const answer = await answerOf(startMessage(saved));
      setReach(null);
      if (!answer.ok) {
        toast(refusalToast("Not started", answer));
        return;
      }
      const { run } = answer;
      toast({
        title: current.trigger === "now" ? "On its way" : "It's on",
        description:
          current.trigger === "now" || run.sent > 0 || !run.complete
            ? runText(run)
            : triggerText(current, today),
        variant: run.complete ? "success" : "error",
      });
      onStarted();
    });

  const working = busy !== null || isSubmitting;

  return (
    <form
      onSubmit={handleSubmit(async (fields) => {
        if (await save(fields))
          toast({ title: "Draft saved", variant: "success" });
      })}
      className="grid min-w-0 grid-cols-1 gap-6 rounded-card border border-ink-600 bg-ink-800 p-5 xl:grid-cols-[minmax(0,1fr)_24rem]"
    >
      <div className="min-w-0 space-y-4">
        {locales.length > 1 && (
          <Segmented
            aria-label="Language of the words below"
            value={lang}
            onValueChange={setLang}
            options={[
              { value: "en", label: "English" },
              { value: "es", label: "Español" },
            ]}
            className="sm:w-64"
          />
        )}
        <MessageWords key={lang} lang={lang} register={register} />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={working}
            loading={busy === "preview"}
            onClick={showPreview}
          >
            <EyeIcon size={15} />
            Preview
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={working}
            loading={busy === "test"}
            onClick={sendMeTest}
          >
            <MailIcon size={15} />
            Send me a test
          </Button>
        </div>
      </div>

      <div className="min-w-0 space-y-5">
        <MessageTarget
          control={control}
          register={register}
          trigger={current.trigger}
          today={today}
        />

        {problems.length > 0 && (
          <ul className="space-y-1 rounded-field border border-ink-600 bg-ink-850 px-4 py-3 text-xs text-ink-300">
            {problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            size="sm"
            variant="secondary"
            disabled={(!isDirty && id !== null) || working}
            loading={isSubmitting}
          >
            Save draft
          </Button>
          <Button
            type="button"
            size="sm"
            variant="brand"
            disabled={problems.length > 0 || working}
            loading={busy === "check"}
            onClick={check}
          >
            {START_LABEL[current.trigger]}…
          </Button>
        </div>
      </div>

      <PreviewDialog
        html={preview}
        subject={current.content[lang].subject}
        onClose={() => setPreview(null)}
      />
      <StartDialog
        message={current}
        reach={reach}
        today={today}
        pending={busy === "start"}
        onCancel={() => setReach(null)}
        onStart={start}
      />
    </form>
  );
};
