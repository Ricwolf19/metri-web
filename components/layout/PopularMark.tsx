"use client";

import { StarSolidIcon } from "@/components/icons";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The site menu's mark on its most used entries (`popular` in `site-nav.ts`):
 * a small solid star in the accent, the same in the desktop panels and the
 * phone drawer. A shape, not only a colour, and named for screen readers
 * ("Popular"), so the mark reads without the legend.
 */
export const PopularMark = ({ className }: { className?: string }) => {
  const t = useT();
  return (
    <span
      title={t("nav.popular")}
      className={cn("inline-flex shrink-0 text-brand", className)}
    >
      <StarSolidIcon size={11} aria-hidden />
      <span className="sr-only">{t("nav.popular")}</span>
    </span>
  );
};

/** What the mark means, said once on a panel's closing row. */
export const PopularLegend = ({ className }: { className?: string }) => {
  const t = useT();
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-[11px] tracking-widest text-ink-500 uppercase",
        className,
      )}
    >
      <StarSolidIcon size={11} className="text-brand" />
      {t("nav.popular")}
    </span>
  );
};
