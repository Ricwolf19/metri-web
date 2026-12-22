import type { Metadata } from "next";

import { FoodCategoryPage } from "@/components/foods/FoodCategoryPage";
import { categoryMetadata, categoryStaticParams } from "@/lib/foods/view";

export const generateStaticParams = categoryStaticParams;

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> => categoryMetadata((await params).category, "es");

const FoodCategoryEsPage = async ({
  params,
}: {
  params: Promise<{ category: string }>;
}) => <FoodCategoryPage category={(await params).category} locale="es" />;

export default FoodCategoryEsPage;
