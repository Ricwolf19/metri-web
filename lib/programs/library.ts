import type { Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";

/**
 * The programs library (`/programs`, `/es/programas`): the app's built-in
 * programs and warm-ups as pages. This is the client-safe part (the paths, the
 * export formats); the content is in `catalog.ts`, server-only.
 */

/** The day the library's content last changed: its sitemap `<lastmod>`. Move
 * it when a copy from the app (`scripts/sync-programs.ts`) changes a page. */
export const PROGRAMS_UPDATED_ON = "2026-12-22";

/** A program's or a warm-up's page: the app's id, the same in both languages. */
export const programPath = (id: string, locale: Locale): string =>
  `${routePath("programs", locale)}/${id}`;

/** What a program or a warm-up can be kept as (`export.ts`, `pdf.tsx`). */
export const EXPORT_FORMATS = ["pdf", "xlsx", "csv", "md"] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

/** Under `/api`, so the language redirect and crawlers leave it alone. */
export const exportPath = (
  id: string,
  format: ExportFormat,
  locale: Locale,
): string => `/api/programs/${id}/export?format=${format}&locale=${locale}`;
