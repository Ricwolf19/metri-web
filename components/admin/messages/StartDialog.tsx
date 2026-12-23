import { START_LABEL } from "@/components/admin/messages/fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { type MessageInput, messageLocales } from "@/lib/messages/model";
import { audienceText, triggerText } from "@/lib/messages/words";

/** The last question before a message is switched on: when it goes, to whom,
 * and how many accounts that is today. Open while there is a `reach`. */
export const StartDialog = ({
  message,
  reach,
  today,
  pending,
  onCancel,
  onStart,
}: {
  message: MessageInput;
  reach: number | null;
  today: string;
  pending: boolean;
  onCancel: () => void;
  onStart: () => void;
}) => {
  const { trigger, audience, content } = message;
  const label = START_LABEL[trigger];
  const pointless = reach === 0 && trigger === "now";
  return (
    <Dialog
      open={reach !== null}
      onOpenChange={(next) => {
        if (!next && !pending) onCancel();
      }}
    >
      <DialogContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <DialogTitle className="pr-10 break-words">
            {label}: {content[messageLocales(audience)[0]].subject}
          </DialogTitle>
          <DialogDescription>
            {triggerText(message, today)}. {audienceText(audience)} with the
            news on: <span className="font-mono text-ink-50">{reach}</span>{" "}
            today
            {trigger === "signup"
              ? ", though only accounts that reach that day from now on get it."
              : "."}
          </DialogDescription>
        </div>
        {pointless && (
          <p className="text-sm text-ink-300">
            Nobody would get it now, so there is nothing to send.
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            variant="brand"
            disabled={pointless}
            loading={pending}
            onClick={onStart}
          >
            {label}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
