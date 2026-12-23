import { ExportLinks } from "@/components/programs/ExportLinks";
import { createT, type Locale } from "@/lib/i18n/config";

/** The files a program or a warm-up can be kept as, under their heading. */
export const KeepIt = ({
  id,
  kind,
  locale,
  className,
}: {
  id: string;
  kind: "program" | "warmup";
  locale: Locale;
  className?: string;
}) => {
  const t = createT(locale);
  return (
    <section className={className}>
      <h2 className="text-xl font-bold text-ink-50">{t("programs.keep")}</h2>
      <p className="mt-1 mb-4 text-base text-ink-300">
        {t("programs.keepHint")}
      </p>
      <ExportLinks id={id} kind={kind} />
    </section>
  );
};
