import type { Metadata } from "next";

import { FoodCategoryPage } from "@/components/foods/FoodCategoryPage";
import { categoryMetadata, categoryStaticParams } from "@/lib/foods/view";

export const generateStaticParams = categoryStaticParams;

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> => categoryMetadata((await params).category, "en");

const FoodCategoryEnPage = async ({
  params,
}: {
  params: Promise<{ category: string }>;
}) => <FoodCategoryPage category={(await params).category} locale="en" />;

export default FoodCategoryEnPage;
