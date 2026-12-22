import { ExternalLinkIcon } from "@/components/icons";
import { offProductUrl, OFF_URL } from "@/lib/foods/library";
import type { TFunction } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/**
 * Open Food Facts' credit, wherever its products show: "Product data: Open
 * Food Facts contributors (ODbL)", the app's words, linking the product's own
 * page (or the site, under a list). The ODbL asks for it: the web's copy is a
 * derivative database (`lib/foods/data/ATTRIBUTION.md`). No hooks: it draws in
 * a server page or a client list from the `t` it's handed.
 */
export const OffCredit = ({
  t,
  code,
  className,
}: {
  t: TFunction;
  /** The product whose page the credit links; the site without one. */
  code?: string;
  className?: string;
}) => (
  <a
    href={code ? offProductUrl(code) : OFF_URL}
    target="_blank"
    rel="noreferrer noopener"
    className={cn(
      "inline-flex items-center gap-1 text-xs text-ink-400 underline-offset-2 hover:text-ink-200 hover:underline",
      className,
    )}
  >
    {t("foods.packaged.credit")}
    <ExternalLinkIcon size={12} className="shrink-0" />
  </a>
);
