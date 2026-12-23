import { render } from "@react-email/components";
import { createElement } from "react";

import { createT } from "@/lib/i18n/config";

import { MessageEmail, type MessageEmailProps } from "./templates/MessageEmail";
import { MonthlyReportEmail } from "./templates/MonthlyReportEmail";
import { MonthlyTipsEmail } from "./templates/MonthlyTipsEmail";
import {
  ReleaseEmail,
  releaseEmailCopy,
  type ReleaseEmailProps,
  releaseEmailText,
} from "./templates/ReleaseEmail";
import { ResetPasswordEmail } from "./templates/ResetPasswordEmail";
import { VerifyEmail } from "./templates/VerifyEmail";

type Rendered = { html: string; text: string };

/** Render a transactional email into HTML + plain-text fallback. Plain-text is required because some clients (and our debug previews) prefer it, and Resend accepts both. */
const renderEmail = async (template: React.ReactElement): Promise<Rendered> => {
  const [html, text] = await Promise.all([
    render(template),
    render(template, { plainText: true }),
  ]);
  return { html, text };
};

/** The account emails take no name: see `VerifyEmail`. */
export const renderVerifyEmail = (props: {
  url: string;
  expiresIn?: string;
}): Promise<Rendered> => renderEmail(createElement(VerifyEmail, props));

export const renderResetPasswordEmail = (props: {
  url: string;
  expiresIn?: string;
}): Promise<Rendered> => renderEmail(createElement(ResetPasswordEmail, props));

/** The release email writes its own plain-text part (its tables scrape
 * badly) and its subject, which follows the release's kind. */
export const renderReleaseEmail = async (
  props: ReleaseEmailProps,
): Promise<Rendered & { subject: string }> => ({
  html: await render(createElement(ReleaseEmail, props)),
  text: releaseEmailText(props),
  subject: releaseEmailCopy(props, createT(props.locale)).subject,
});

export const renderMonthlyReportEmail = (
  props: React.ComponentProps<typeof MonthlyReportEmail>,
): Promise<Rendered> => renderEmail(createElement(MonthlyReportEmail, props));

export const renderMonthlyTipsEmail = (
  props: React.ComponentProps<typeof MonthlyTipsEmail>,
): Promise<Rendered> => renderEmail(createElement(MonthlyTipsEmail, props));

export const renderMessageEmail = (
  props: MessageEmailProps,
): Promise<Rendered> => renderEmail(createElement(MessageEmail, props));
