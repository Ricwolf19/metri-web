import { createT, type Locale } from "@/lib/i18n/config";
import type { MessageContent } from "@/lib/messages/model";
import { type Block, type Inline, parseBody } from "@/lib/messages/text";
import { absoluteUrl } from "@/lib/utils";

import {
  CtaButton,
  EmailHeading,
  EmailLink,
  EmailParagraph,
  EmailShell,
  emailTheme,
} from "./BaseLayout";

export type MessageEmailProps = {
  locale: Locale;
  content: MessageContent;
  // Per-recipient; the sender passes a placeholder and swaps it after render.
  unsubscribeUrl: string;
};

const linkTo = (href: string) =>
  href.startsWith("/") ? absoluteUrl(href) : href;

const Words = ({ content }: { content: Inline[] }) =>
  content.map((part, i) => {
    if (part.type === "bold") return <strong key={i}>{part.text}</strong>;
    if (part.type === "link")
      return (
        <EmailLink key={i} href={linkTo(part.href)}>
          {part.text}
        </EmailLink>
      );
    return part.text;
  });

const BodyBlock = ({ block }: { block: Block }) =>
  block.type === "paragraph" ? (
    <EmailParagraph>
      <Words content={block.content} />
    </EmailParagraph>
  ) : (
    <ul
      style={{
        margin: "0 0 16px",
        paddingLeft: 20,
        fontSize: 15,
        lineHeight: 1.6,
        color: emailTheme.text,
      }}
    >
      {block.items.map((item, i) => (
        <li key={i} style={{ margin: "0 0 6px" }}>
          <Words content={item} />
        </li>
      ))}
    </ul>
  );

/** The first words of the body, for the line an inbox shows beside the subject. */
const previewText = (blocks: Block[]): string => {
  const [first] = blocks;
  const words = first?.type === "list" ? first.items[0] : first?.content;
  return (words ?? [])
    .map((part) => part.text)
    .join("")
    .slice(0, 140);
};

/** A message the admin wrote (`lib/messages`), in the account emails' shell. */
export const MessageEmail = ({
  locale,
  content,
  unsubscribeUrl,
}: MessageEmailProps) => {
  const t = createT(locale);
  const blocks = parseBody(content.body);
  return (
    <EmailShell
      lang={locale}
      preview={previewText(blocks) || content.heading}
      tagline={t("releaseEmail.tagline")}
      footerNote={
        <>
          {t("newsEmail.footer")}{" "}
          <EmailLink href={unsubscribeUrl}>
            {t("newsEmail.unsubscribe")}
          </EmailLink>
        </>
      }
    >
      <EmailHeading>{content.heading}</EmailHeading>
      {blocks.map((block, i) => (
        <BodyBlock key={i} block={block} />
      ))}
      {content.ctaLabel && content.ctaUrl && (
        <CtaButton
          block
          href={linkTo(content.ctaUrl)}
          label={content.ctaLabel}
        />
      )}
    </EmailShell>
  );
};
