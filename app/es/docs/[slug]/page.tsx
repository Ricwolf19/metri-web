import type { Metadata } from "next";

import { TrackView } from "@/components/analytics/TrackView";
import { DocArticle } from "@/components/docs/DocArticle";
import { getDoc, getDocSlugs } from "@/lib/docs";
import { pageTitle, socialMetadata } from "@/lib/seo/pages";

export const generateStaticParams = () =>
  getDocSlugs("es").map((slug) => ({ slug }));

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> => {
  const { slug } = await params;
  const doc = getDoc("es", slug);
  if (!doc) return {};
  return {
    title: pageTitle(doc.meta.title),
    description: doc.meta.description,
    alternates: {
      canonical: `/es/docs/${slug}`,
      languages: {
        en: `/docs/${slug}`,
        es: `/es/docs/${slug}`,
        "x-default": `/docs/${slug}`,
      },
    },
    ...socialMetadata({
      path: `/es/docs/${slug}`,
      locale: "es",
      title: doc.meta.title,
      description: doc.meta.description,
      type: "article",
    }),
  };
};

const DocPageEs = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  return (
    <>
      <TrackView event="docs_viewed" properties={{ slug, locale: "es" }} />
      <DocArticle locale="es" slug={slug} />
    </>
  );
};

export default DocPageEs;
