"use client";

import {
  CodeIcon,
  DatabaseIcon,
  EditIcon,
  type IconProps,
  PrinterIcon,
} from "@/components/icons";
import { track } from "@/lib/analytics/track";
import { useI18n } from "@/lib/i18n";
import {
  EXPORT_FORMATS,
  type ExportFormat,
  exportPath,
} from "@/lib/programs/library";
import type { TranslationKey } from "@/lib/i18n/en";

const ICONS: Record<ExportFormat, React.ComponentType<IconProps>> = {
  pdf: PrinterIcon,
  xlsx: DatabaseIcon,
  csv: CodeIcon,
  md: EditIcon,
};

/** The two formats whose use differs between a plan and a list of steps. */
const WARMUP_HINT: Partial<Record<ExportFormat, TranslationKey>> = {
  pdf: "programs.format.pdf.warmupHint",
  xlsx: "programs.format.xlsx.warmupHint",
};

/** A program or a warm-up as files to keep: plain download links, so they
 * work before hydration and from "Save link as". */
export const ExportLinks = ({
  id,
  kind,
}: {
  id: string;
  kind: "program" | "warmup";
}) => {
  const { t, locale } = useI18n();
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {EXPORT_FORMATS.map((format) => {
        const Icon = ICONS[format];
        const hint =
          (kind === "warmup" && WARMUP_HINT[format]) ||
          (`programs.format.${format}.hint` as const);
        return (
          <li key={format}>
            <a
              href={exportPath(id, format, locale)}
              download
              onClick={() => track("program_exported", { id, format })}
              className="flex h-full items-center gap-3 rounded-field border border-ink-600 bg-ink-850 px-4 py-3 transition-colors hover:border-brand/40 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
            >
              <Icon size={18} className="shrink-0 text-brand" />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink-50">
                  {t(`programs.format.${format}`)}
                </span>
                <span className="block text-xs text-ink-400">{t(hint)}</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
};
