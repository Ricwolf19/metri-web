import { foodCategoryCard, pageCard } from "@/lib/og/cards";
import { ogContentType, ogSize, renderOgCard } from "@/lib/og/render";
import { categoryStaticParams } from "@/lib/foods/view";

export const alt = "Metri · Categoría de alimentos";
export const size = ogSize;
export const contentType = ogContentType;

export const generateStaticParams = categoryStaticParams;

const Image = async ({ params }: { params: Promise<{ category: string }> }) => {
  const { category } = await params;
  return renderOgCard(
    foodCategoryCard(category, "es") ?? pageCard("foods", "es"),
  );
};

export default Image;
