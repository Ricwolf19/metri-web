import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CalculatorPage } from "@/components/calculators/CalculatorPage";
import { CALC_CONTENT } from "@/lib/calculators/content";
import { CALC_IDS, calcIdForSlug, ROUTES } from "@/lib/i18n/routes";
import { routeMetadata } from "@/lib/seo/pages";

export const generateStaticParams = () =>
  CALC_IDS.map((id) => ({ calc: ROUTES[id].en.split("/").pop() as string }));

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ calc: string }>;
}): Promise<Metadata> => {
  const { calc } = await params;
  const id = calcIdForSlug("en", calc);
  if (!id) return {};
  const c = CALC_CONTENT[id].en;
  return routeMetadata({
    id,
    locale: "en",
    title: c.seoTitle,
    description: c.seoDescription,
  });
};

const CalcRoute = async ({ params }: { params: Promise<{ calc: string }> }) => {
  const { calc } = await params;
  const id = calcIdForSlug("en", calc);
  if (!id) notFound();
  return <CalculatorPage locale="en" id={id} />;
};

export default CalcRoute;
