import { pageCard } from "@/lib/og/cards";
import { ogContentType, ogSize, renderOgCard } from "@/lib/og/render";

export const alt = "Metri · Exercise library";
export const size = ogSize;
export const contentType = ogContentType;

const Image = () => renderOgCard(pageCard("exercises", "en"));

export default Image;
