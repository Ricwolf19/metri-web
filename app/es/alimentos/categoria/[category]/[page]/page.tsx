import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FoodCategoryPage } from "@/components/foods/FoodCategoryPage";
import { isFoodCategory } from "@/lib/foods/library";
import { categoryMetadata, categoryPageParams, pageIn } from "@/lib/foods/view";

type Params = Promise<{ category: string; page: string }>;

/** A category's later pages (`/2`, `/3`…), every one at build. */
export const generateStaticParams = categoryPageParams;

export const generateMetadata = async ({
  params,
}: {
  params: Params;
}): Promise<Metadata> => {
  const { category, page } = await params;
  const n = isFoodCategory(category) ? pageIn(category, page) : null;
  return n ? categoryMetadata(category, "es", n) : {};
};

const FoodCategoryPageEsN = async ({ params }: { params: Params }) => {
  const { category, page } = await params;
  const n = isFoodCategory(category) ? pageIn(category, page) : null;
  if (!n) notFound();
  return <FoodCategoryPage category={category} locale="es" page={n} />;
};

export default FoodCategoryPageEsN;
