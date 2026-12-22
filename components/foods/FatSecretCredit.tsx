import { FATSECRET_CREDIT, FATSECRET_URL } from "@/lib/foods/online";

/** FatSecret's attribution, wherever its data shows (and once on the index):
 * its own words, never translated, linking its platform. No hooks. */
export const FatSecretCredit = ({ className }: { className?: string }) => (
  <a
    href={FATSECRET_URL}
    target="_blank"
    rel="noreferrer noopener"
    lang="en"
    className={
      className ??
      "text-xs text-ink-400 underline-offset-2 hover:text-ink-200 hover:underline"
    }
  >
    {FATSECRET_CREDIT}
  </a>
);
