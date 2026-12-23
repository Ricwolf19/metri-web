import type { Locale } from "@/lib/i18n/config";
import {
  type MessageAudience,
  type MessageContent,
  type MessageInput,
  type MessageTrigger,
  readEmails,
} from "@/lib/messages/model";

/** A message as the form's fields hold it: emails and days as typed. */
export type MessageFields = {
  content: Record<Locale, MessageContent>;
  locale: MessageAudience["locale"];
  plan: MessageAudience["plan"];
  emails: string;
  trigger: MessageTrigger;
  sendOn: string;
  delayDays: string;
};

export const toFields = ({
  content,
  audience,
  trigger,
  sendOn,
  delayDays,
}: MessageInput): MessageFields => ({
  content,
  locale: audience.locale,
  plan: audience.plan,
  emails: audience.emails.join("\n"),
  trigger,
  sendOn: sendOn ?? "",
  delayDays: delayDays === null ? "" : String(delayDays),
});

export const toMessage = (fields: MessageFields): MessageInput => ({
  content: fields.content,
  audience: {
    locale: fields.locale,
    plan: fields.plan,
    emails: readEmails(fields.emails),
  },
  trigger: fields.trigger,
  sendOn: fields.sendOn || null,
  delayDays: fields.delayDays === "" ? null : Number(fields.delayDays),
});

/** What the button that switches a message on is called. */
export const START_LABEL: Record<MessageTrigger, string> = {
  now: "Send now",
  date: "Schedule",
  yearly: "Turn on",
  signup: "Turn on",
};
