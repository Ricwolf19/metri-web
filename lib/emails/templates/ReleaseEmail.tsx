import { Head, Html, Img, Preview } from "@react-email/components";

import { createT, type Locale, type TFunction } from "@/lib/i18n/config";
import type { ReleaseKind } from "@/lib/releases/contract";
import { type Highlight, releaseHighlights } from "@/lib/releases/highlights";
import { absoluteUrl } from "@/lib/utils";

import { emailTheme, MONO_FONT } from "./BaseLayout";

/**
 * "A new version is out", in one card: the version, one sentence on what to
 * do, the release's highlights (never the whole changelog) and a link to all
 * of it. An APK release leads with "Download Metri <version>" (the download
 * page); an OTA release installs itself, so the download page is only the
 * way in for a new phone.
 *
 * Built for Gmail on a phone first: tables with `bgcolor` AND
 * `background-color` on every table and cell (Gmail's dark mode repaints
 * what is left unset), a dark-only colour scheme, a logo PNG baked onto the
 * card's colour (no transparency, never an SVG), inline styles plus one
 * media query that gives narrow screens their width back.
 *
 * Never link the APK from here. Email apps open links in an embedded browser,
 * where a file download silently does nothing; the page can tell and offer a
 * way out (see `DownloadButtons`), and it carries the install steps.
 */

export type ReleaseEmailProps = {
  locale: Locale;
  version: string;
  kind: ReleaseKind;
  /** release-please changelog, markdown. */
  notes: string;
  downloadPageUrl: string;
  /** The GitHub release page: the full notes behind "See all N changes". */
  releaseUrl: string;
  // Per-recipient; `notify.ts` passes a placeholder and swaps it after render.
  unsubscribeUrl: string;
};

/** The release email's colours: `emailTheme` plus the mark's brand lime.
 * `card` is baked into `/brand/email-mark.png`: change both together
 * (`bun run gen:favicons`). */
const C = {
  page: emailTheme.bg,
  card: emailTheme.card,
  border: emailTheme.cardBorder,
  raised: "#1E1E24",
  heading: emailTheme.text,
  body: "#D4D4D8",
  muted: emailTheme.textMuted,
  brand: "#BEF82B",
  brandText: emailTheme.accentText,
} as const;

const SANS =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const MARK = { src: "/brand/email-mark.png", width: 40, height: 28 } as const;

/** Narrow screens get their width back: Gmail's app adds its own margins. */
const CSS = `
:root { color-scheme: dark; supported-color-schemes: dark; }
body { margin: 0 !important; padding: 0 !important; }
@media only screen and (max-width: 520px) {
  .rm-gutter { padding: 12px 8px 24px !important; }
  .rm-card { padding: 28px 20px 24px !important; }
  .rm-heading { font-size: 22px !important; line-height: 28px !important; }
}
`;

/** React's types leave `bgcolor` off cells; every email client reads it. */
const bg = (color: string): Record<string, string> => ({ bgcolor: color });

const TABLE = {
  role: "presentation",
  width: "100%",
  cellPadding: 0,
  cellSpacing: 0,
  border: 0,
} as const;

/**
 * Gmail turns a bare domain into a blue link mid-sentence ("metrifitness.com's
 * fields"). A zero-width space after the dot breaks the match and shows
 * nothing.
 */
const unlinkDomains = (text: string): string =>
  text.replace(/\b([a-z0-9-]+)\.(info|com|org|net|io|dev|app)\b/gi, "$1.​$2");

/** A row of the card, its cell painted the card's colour. */
const CardRow = ({
  children,
  padding,
}: {
  children: React.ReactNode;
  padding: string;
}) => (
  <tr>
    <td {...bg(C.card)} style={{ backgroundColor: C.card, padding }}>
      {children}
    </td>
  </tr>
);

const Divider = () => (
  <table {...TABLE} bgcolor={C.card} style={{ backgroundColor: C.card }}>
    <tbody>
      <tr>
        <td
          {...bg(C.border)}
          height={1}
          style={{
            backgroundColor: C.border,
            fontSize: 0,
            lineHeight: "1px",
            height: 1,
          }}
        >
          &nbsp;
        </td>
      </tr>
    </tbody>
  </table>
);

/** A filled button that holds up where links take no padding: the cell
 * carries the colour, the link fills the cell. */
const Button = ({
  href,
  label,
  primary,
}: {
  href: string;
  label: string;
  primary: boolean;
}) => {
  const fill = primary ? C.brand : C.raised;
  return (
    <table
      role="presentation"
      cellPadding={0}
      cellSpacing={0}
      border={0}
      width={primary ? "100%" : undefined}
      bgcolor={C.card}
      style={{ backgroundColor: C.card }}
    >
      <tbody>
        <tr>
          <td
            {...bg(fill)}
            align="center"
            style={{
              backgroundColor: fill,
              border: `1px solid ${primary ? C.brand : C.border}`,
              borderRadius: 10,
            }}
          >
            <a
              href={href}
              style={{
                display: "block",
                padding: primary ? "14px 20px" : "11px 18px",
                fontFamily: SANS,
                fontSize: primary ? 16 : 15,
                lineHeight: "22px",
                fontWeight: primary ? 700 : 600,
                color: primary ? C.brandText : C.heading,
                textAlign: "center",
                textDecoration: "none",
              }}
            >
              {label}
            </a>
          </td>
        </tr>
      </tbody>
    </table>
  );
};

const GroupLabel = ({ children }: { children: React.ReactNode }) => (
  <p
    style={{
      margin: "0 0 12px",
      fontFamily: MONO_FONT,
      fontSize: 12,
      lineHeight: "16px",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: C.muted,
    }}
  >
    {children}
  </p>
);

/** One change a row: the subject, its scope quietly under it. */
const ChangeList = ({ items }: { items: Highlight[] }) => (
  <table {...TABLE} bgcolor={C.card} style={{ backgroundColor: C.card }}>
    <tbody>
      {items.map((item) => (
        <tr key={`${item.scope}:${item.text}`}>
          <td
            {...bg(C.card)}
            width={18}
            valign="top"
            style={{
              backgroundColor: C.card,
              padding: "0 0 12px",
              fontFamily: SANS,
              fontSize: 16,
              lineHeight: "22px",
              fontWeight: 700,
              color: C.brand,
            }}
          >
            –
          </td>
          <td
            {...bg(C.card)}
            valign="top"
            style={{
              backgroundColor: C.card,
              padding: "0 0 12px",
              fontFamily: SANS,
              fontSize: 15,
              lineHeight: "22px",
              color: C.body,
            }}
          >
            {unlinkDomains(item.text)}
            {item.scope ? (
              <span
                style={{
                  display: "block",
                  fontSize: 13,
                  lineHeight: "18px",
                  color: C.muted,
                }}
              >
                {item.scope}
              </span>
            ) : null}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

/** The words, worked out once for the HTML and the plain-text part. */
export const releaseEmailCopy = (props: ReleaseEmailProps, t: TFunction) => {
  const { version } = props;
  const ota = props.kind === "ota";
  const highlights = releaseHighlights(props.notes);
  const left = highlights.total - highlights.items.length;
  return {
    subject: t(ota ? "releaseEmail.otaSubject" : "releaseEmail.subject", {
      version,
    }),
    preview: t(ota ? "releaseEmail.otaPreview" : "releaseEmail.preview"),
    kicker: t(ota ? "releaseEmail.otaKicker" : "releaseEmail.kicker", {
      version,
    }),
    heading: t(ota ? "releaseEmail.otaHeading" : "releaseEmail.heading"),
    intro: t(ota ? "releaseEmail.otaIntro" : "releaseEmail.intro", {
      version,
    }),
    download: ota ? null : t("releaseEmail.download", { version }),
    whatsNew: t("releaseEmail.whatsNew"),
    fixed: t("releaseEmail.fixed"),
    features: highlights.items.filter((item) => item.group === "feature"),
    fixes: highlights.items.filter((item) => item.group === "fix"),
    // Every change is on the release page; say how many this one left out.
    seeAll:
      highlights.items.length === 0
        ? t("releaseEmail.seeChanges")
        : left > 0
          ? t("releaseEmail.seeAll", { count: String(highlights.total) })
          : null,
    newPhone: ota
      ? {
          body: t("releaseEmail.otaNewPhone"),
          label: t("releaseEmail.otaDownload"),
        }
      : null,
    tagline: t("releaseEmail.tagline"),
    unsubscribe: t("releaseEmail.unsubscribe"),
  };
};

export const ReleaseEmail = (props: ReleaseEmailProps) => {
  const { locale, downloadPageUrl, releaseUrl, unsubscribeUrl } = props;
  const copy = releaseEmailCopy(props, createT(locale));
  const hasChanges = copy.features.length + copy.fixes.length > 0;
  return (
    <Html lang={locale} style={{ colorScheme: "dark" }}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </Head>
      {/* A bare body: react-email's wraps its children in a table of its
          own, one with no colour. */}
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: C.page,
          color: C.body,
          fontFamily: SANS,
        }}
      >
        <Preview>{copy.preview}</Preview>
        <table {...TABLE} bgcolor={C.page} style={{ backgroundColor: C.page }}>
          <tbody>
            <tr>
              <td
                {...bg(C.page)}
                align="center"
                className="rm-gutter"
                style={{ backgroundColor: C.page, padding: "32px 16px" }}
              >
                <table
                  {...TABLE}
                  bgcolor={C.page}
                  style={{ backgroundColor: C.page, maxWidth: 580 }}
                >
                  <tbody>
                    <tr>
                      <td
                        {...bg(C.card)}
                        className="rm-card"
                        style={{
                          backgroundColor: C.card,
                          border: `1px solid ${C.border}`,
                          borderRadius: 14,
                          padding: "36px 36px 32px",
                        }}
                      >
                        <table
                          {...TABLE}
                          bgcolor={C.card}
                          style={{ backgroundColor: C.card }}
                        >
                          <tbody>
                            <CardRow padding="0 0 28px">
                              <Img
                                src={absoluteUrl(MARK.src)}
                                width={MARK.width}
                                height={MARK.height}
                                alt="Metri"
                                style={{
                                  display: "block",
                                  border: 0,
                                  outline: "none",
                                  width: MARK.width,
                                  height: MARK.height,
                                }}
                              />
                            </CardRow>
                            <CardRow padding="0 0 10px">
                              <p
                                style={{
                                  margin: 0,
                                  fontFamily: MONO_FONT,
                                  fontSize: 12,
                                  lineHeight: "16px",
                                  fontWeight: 700,
                                  letterSpacing: "0.08em",
                                  textTransform: "uppercase",
                                  color: C.brand,
                                }}
                              >
                                {copy.kicker}
                              </p>
                            </CardRow>
                            <CardRow padding="0 0 12px">
                              <h1
                                className="rm-heading"
                                style={{
                                  margin: 0,
                                  fontFamily: SANS,
                                  fontSize: 24,
                                  lineHeight: "30px",
                                  fontWeight: 700,
                                  letterSpacing: "-0.01em",
                                  color: C.heading,
                                }}
                              >
                                {copy.heading}
                              </h1>
                            </CardRow>
                            <CardRow padding="0 0 24px">
                              <p
                                style={{
                                  margin: 0,
                                  fontFamily: SANS,
                                  fontSize: 16,
                                  lineHeight: "24px",
                                  color: C.body,
                                }}
                              >
                                {copy.intro}
                              </p>
                            </CardRow>
                            {copy.download ? (
                              <CardRow padding="0 0 28px">
                                <Button
                                  href={downloadPageUrl}
                                  label={copy.download}
                                  primary
                                />
                              </CardRow>
                            ) : null}
                            {hasChanges || copy.seeAll ? (
                              <CardRow padding="0 0 24px">
                                <Divider />
                              </CardRow>
                            ) : null}
                            {copy.features.length > 0 ? (
                              <CardRow padding="0 0 4px">
                                <GroupLabel>{copy.whatsNew}</GroupLabel>
                                <ChangeList items={copy.features} />
                              </CardRow>
                            ) : null}
                            {copy.fixes.length > 0 ? (
                              <CardRow padding="8px 0 4px">
                                <GroupLabel>{copy.fixed}</GroupLabel>
                                <ChangeList items={copy.fixes} />
                              </CardRow>
                            ) : null}
                            {copy.seeAll ? (
                              <CardRow padding="8px 0 0">
                                <Button
                                  href={releaseUrl}
                                  label={`${copy.seeAll} →`}
                                  primary={false}
                                />
                              </CardRow>
                            ) : null}
                            {copy.newPhone ? (
                              <>
                                <CardRow padding="28px 0 20px">
                                  <Divider />
                                </CardRow>
                                <CardRow padding="0 0 14px">
                                  <p
                                    style={{
                                      margin: 0,
                                      fontFamily: SANS,
                                      fontSize: 15,
                                      lineHeight: "22px",
                                      color: C.muted,
                                    }}
                                  >
                                    {copy.newPhone.body}
                                  </p>
                                </CardRow>
                                <CardRow padding="0">
                                  <Button
                                    href={downloadPageUrl}
                                    label={copy.newPhone.label}
                                    primary={false}
                                  />
                                </CardRow>
                              </>
                            ) : null}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                    <tr>
                      <td
                        {...bg(C.page)}
                        align="center"
                        style={{
                          backgroundColor: C.page,
                          padding: "24px 16px 0",
                          fontFamily: SANS,
                          fontSize: 13,
                          lineHeight: "20px",
                          color: C.muted,
                          textAlign: "center",
                        }}
                      >
                        {copy.tagline}
                        <br />
                        <a
                          href={unsubscribeUrl}
                          style={{
                            color: C.muted,
                            textDecoration: "underline",
                          }}
                        >
                          {copy.unsubscribe}
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </Html>
  );
};

/** The plain-text part, written out rather than scraped from the tables. */
export const releaseEmailText = (props: ReleaseEmailProps): string => {
  const copy = releaseEmailCopy(props, createT(props.locale));
  const list = (label: string, items: Highlight[]) =>
    items.length === 0
      ? []
      : [
          label,
          ...items.map(
            (item) => `- ${item.text}${item.scope ? ` (${item.scope})` : ""}`,
          ),
          "",
        ];
  return [
    copy.kicker,
    copy.heading,
    "",
    copy.intro,
    "",
    ...(copy.download
      ? [`${copy.download}: ${props.downloadPageUrl}`, ""]
      : []),
    ...list(copy.whatsNew, copy.features),
    ...list(copy.fixed, copy.fixes),
    ...(copy.seeAll ? [`${copy.seeAll}: ${props.releaseUrl}`, ""] : []),
    ...(copy.newPhone
      ? [
          copy.newPhone.body,
          `${copy.newPhone.label}: ${props.downloadPageUrl}`,
          "",
        ]
      : []),
    "--",
    copy.tagline,
    `${copy.unsubscribe}: ${props.unsubscribeUrl}`,
    "",
  ].join("\n");
};
