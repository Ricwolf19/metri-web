import { CSV_TYPE } from "@/lib/exports/csv";
import { XLSX_TYPE } from "@/lib/exports/xlsx";
import type { Locale } from "@/lib/i18n/config";
import {
  getProgram,
  getWarmup,
  type Program,
  type Warmup,
} from "@/lib/programs/catalog";
import {
  programCsv,
  programMarkdown,
  programXlsx,
  warmupCsv,
  warmupMarkdown,
  warmupXlsx,
} from "@/lib/programs/export";
import { EXPORT_FORMATS, type ExportFormat } from "@/lib/programs/library";
import { renderProgramPdf, renderWarmupPdf } from "@/lib/programs/pdf";
import { isOneOf } from "@/lib/utils";

const TYPES: Record<ExportFormat, string> = {
  pdf: "application/pdf",
  xlsx: XLSX_TYPE,
  csv: CSV_TYPE,
  md: "text/markdown; charset=utf-8",
};

type Builders<T> = Record<
  ExportFormat,
  (item: T, locale: Locale) => string | Buffer | Promise<Buffer>
>;

const PROGRAM: Builders<Program> = {
  pdf: renderProgramPdf,
  xlsx: programXlsx,
  csv: programCsv,
  md: programMarkdown,
};

const WARMUP: Builders<Warmup> = {
  pdf: renderWarmupPdf,
  xlsx: warmupXlsx,
  csv: warmupCsv,
  md: warmupMarkdown,
};

/**
 * GET /api/programs/<id>/export?format=pdf|xlsx|csv|md&locale=en|es: a
 * built-in program or warm-up as a file. Public, and the same for everyone
 * until the next deploy, so the CDN answers repeats.
 */
export const GET = async (
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  const { id } = await params;
  const query = new URL(req.url).searchParams;
  const format = query.get("format");
  if (!isOneOf(EXPORT_FORMATS, format))
    return new Response(`format must be one of ${EXPORT_FORMATS.join(", ")}`, {
      status: 400,
    });
  const locale: Locale = query.get("locale") === "es" ? "es" : "en";

  const program = getProgram(id, locale);
  const warmup = program ? null : getWarmup(id, locale);
  if (!program && !warmup) return new Response("Not found", { status: 404 });

  const body = program
    ? await PROGRAM[format](program, locale)
    : await WARMUP[format](warmup!, locale);
  return new Response(typeof body === "string" ? body : new Uint8Array(body), {
    headers: {
      "content-type": TYPES[format],
      "content-disposition": `attachment; filename="${id}-${locale}.${format}"`,
      "cache-control":
        "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
};
