import { exerciseCard, pageCard } from "@/lib/og/cards";
import { ogContentType, ogSize, renderOgCard } from "@/lib/og/render";
import { exerciseStaticParams } from "@/lib/training/metadata";

export const alt = "Metri · Exercise";
export const size = ogSize;
export const contentType = ogContentType;

/** Every card is drawn at build, like the pages. */
export const generateStaticParams = exerciseStaticParams;

const Image = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return renderOgCard(exerciseCard(id, "en") ?? pageCard("exercises", "en"));
};

export default Image;
