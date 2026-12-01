/**
 * The copy behind one ⓘ on /admin: a one-sentence summary (the tooltip, and
 * the line under the dialog title) and the dialog's five sections. Plain
 * strings, so a server component resolves an entry and hands only its copy
 * to the client hint (`components/admin/InfoHint.tsx`).
 */
export type ExplainerDetail = {
  /** What the figure represents. */
  readonly what: string;
  /** Where the number comes from: the query, the window and its clock, and
   * what is left out. Describes what the code really computes. */
  readonly how: string;
  /** What a reader can decide with it. */
  readonly why: string;
  /** What a high, low or changing value means. */
  readonly read: string;
  /** A worked case with concrete numbers. */
  readonly example: string;
};

export type Explainer = {
  /** One sentence, at most 140 characters, ending in a period. */
  readonly summary: string;
  readonly detail: ExplainerDetail;
};
