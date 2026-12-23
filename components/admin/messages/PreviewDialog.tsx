import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

/** The email as an inbox draws it, in a frame of its own: the site's styles
 * stay out of it, and nothing in it can run. Open while there is `html`. */
export const PreviewDialog = ({
  html,
  subject,
  onClose,
}: {
  html: string | null;
  subject: string;
  onClose: () => void;
}) => (
  <Dialog
    open={html !== null}
    onOpenChange={(next) => {
      if (!next) onClose();
    }}
  >
    <DialogContent className="flex max-w-2xl flex-col gap-4">
      <DialogTitle className="pr-10 break-words">
        {subject || "No subject"}
      </DialogTitle>
      <DialogDescription className="sr-only">
        The email as an inbox draws it.
      </DialogDescription>
      <iframe
        title="Email preview"
        sandbox=""
        srcDoc={html ?? ""}
        className="h-[65dvh] w-full rounded-field border border-ink-600"
      />
    </DialogContent>
  </Dialog>
);
