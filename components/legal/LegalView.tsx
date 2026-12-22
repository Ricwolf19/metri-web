import { Container } from "@/components/shared/Container";
import type { Locale } from "@/lib/i18n/config";
import { LEGAL_CONTENT, type LegalDoc } from "@/lib/legal/content";

/** Static about / privacy / terms page — shared by the EN and ES routes.
 * Content is locale-prop driven so every page prerenders per language. */
export const LegalView = ({
  locale,
  doc,
}: {
  locale: Locale;
  doc: LegalDoc;
}) => {
  const c = LEGAL_CONTENT[doc][locale];

  return (
    <Container className="py-16 sm:py-20">
      <article className="mx-auto max-w-measure">
        <h1 className="text-3xl font-bold tracking-tight text-balance text-ink-50 sm:text-5xl">
          {c.title}
        </h1>
        {c.updated && <p className="mt-3 text-sm text-ink-400">{c.updated}</p>}
        <p className="mt-5 text-base leading-relaxed text-pretty text-ink-300 sm:text-lg">
          {c.lead}
        </p>

        <div className="mt-12 space-y-10">
          {c.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-xl font-semibold text-ink-50">{s.heading}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="mt-3 longform text-ink-200">
                  {p}
                </p>
              ))}
              {/* A data source's credit: its label and link, as the section gives them. */}
              {s.link && (
                <p className="mt-3 longform">
                  <a
                    href={s.link.href}
                    className="font-medium text-brand underline underline-offset-2"
                  >
                    {s.link.label}
                  </a>
                </p>
              )}
            </section>
          ))}
        </div>
      </article>
    </Container>
  );
};
