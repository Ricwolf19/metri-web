import { foodCard, pageCard } from "@/lib/og/cards";
import { ogContentType, ogSize, renderOgCard } from "@/lib/og/render";
import { foodStaticParams } from "@/lib/foods/view";

export const alt = "Metri · Alimento";
export const size = ogSize;
export const contentType = ogContentType;

/** The staples' cards at build, like their pages; an FNDDS food's on request (cached). */
export const generateStaticParams = foodStaticParams;

const Image = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return renderOgCard(foodCard(id, "es") ?? pageCard("foods", "es"));
};

export default Image;
