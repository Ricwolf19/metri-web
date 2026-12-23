import { useId } from "react";
import type { UseFormRegister } from "react-hook-form";

import type { MessageFields } from "@/components/admin/messages/fields";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Locale } from "@/lib/i18n/config";
import { LIMITS, type MessageContent } from "@/lib/messages/model";

type LineName = Exclude<keyof MessageContent, "body">;

/** One language's email: subject, heading, body and button. */
export const MessageWords = ({
  lang,
  register,
}: {
  lang: Locale;
  register: UseFormRegister<MessageFields>;
}) => {
  const ids = useId();
  const line = (
    name: LineName,
    label: string,
    placeholder: string,
    className = "",
  ) => (
    <div className={`space-y-1.5 ${className}`}>
      <Label htmlFor={`${ids}-${name}`}>{label}</Label>
      <Input
        id={`${ids}-${name}`}
        lang={lang}
        placeholder={placeholder}
        maxLength={LIMITS[name]}
        {...register(`content.${lang}.${name}`)}
      />
    </div>
  );
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {line("subject", "Subject", "What the inbox shows", "sm:col-span-2")}
      {line("heading", "Heading", "The first line inside", "sm:col-span-2")}
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${ids}-body`}>Body</Label>
        <Textarea
          id={`${ids}-body`}
          lang={lang}
          rows={12}
          maxLength={LIMITS.body}
          aria-describedby={`${ids}-markup`}
          className="leading-relaxed"
          {...register(`content.${lang}.body`)}
        />
        <p id={`${ids}-markup`} className="text-xs text-ink-400">
          A blank line starts a paragraph and “- ” a list item. **Bold** and
          [links](/programs) work; [[blanks]] must be filled in.
        </p>
      </div>
      {line("ctaLabel", "Button", "Optional")}
      {line("ctaUrl", "Button link", "/programs or https://…")}
    </div>
  );
};
