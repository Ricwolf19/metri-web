import { pageCard } from "@/lib/og/cards";
import { ogContentType, ogSize, renderOgCard } from "@/lib/og/render";

export const alt = "Metri · Food library";
export const size = ogSize;
export const contentType = ogContentType;

const Image = () => renderOgCard(pageCard("foods", "en"));

export default Image;
