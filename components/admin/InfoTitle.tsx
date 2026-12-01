import { InfoHint } from "@/components/admin/InfoHint";
import { ADMIN_EXPLAINERS, type ExplainerId } from "@/lib/analytics/explainers";

/**
 * A figure's name with its ⓘ beside it: a card's title or a headline
 * number's label. The explainer is resolved here, on the server, and only its
 * strings cross to the client hint. The hint sits outside the heading, so
 * the heading reads as its name alone, and `-my-0.5` keeps the hint's 1.5rem
 * hit area inside a `text-sm` line, so the row is as tall as the text.
 */
export const InfoTitle = ({
  as: Heading = "h2",
  title,
  info,
  className,
}: {
  as?: "h2" | "h3" | "p";
  title: string;
  info?: ExplainerId;
  /** The text's type style; the row around it is fixed. */
  className: string;
}) => (
  <div className="flex min-w-0 items-start gap-1">
    <Heading className={className}>{title}</Heading>
    {info ? (
      <InfoHint label={title} {...ADMIN_EXPLAINERS[info]} className="-my-0.5" />
    ) : null}
  </div>
);
