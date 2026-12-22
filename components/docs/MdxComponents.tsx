import Link from "next/link";
import type { MDXComponents } from "mdx/types";

import { AppCallout } from "@/components/docs/AppCallout";
import { AppDemo } from "@/components/docs/AppDemo";
import { autoLinkTerms } from "@/components/docs/autoLinkTerms";
import { Callout } from "@/components/docs/Callout";
import { MuscleBadge } from "@/components/docs/MuscleBadge";
import { proseLinkClass } from "@/components/docs/prose";
import { Term } from "@/components/docs/Term";
import { NearbyLinks } from "@/components/shared/NearbyLinks";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Locale } from "@/lib/i18n/config";
import { isNearbyPlace } from "@/lib/nearby";

/** Factory for MDX element overrides — prose auto-links glossary terms per
 * locale; `slug` names the guide in what its links report (`NearbyLinks`). */
export const getMdxComponents = (
  locale: Locale,
  slug: string,
): MDXComponents => ({
  h2: (props) => (
    <h2
      className="mt-12 scroll-mt-24 text-2xl font-bold tracking-tight text-ink-50"
      {...props}
    />
  ),
  h3: (props) => (
    <h3
      className="mt-8 scroll-mt-24 text-xl font-semibold text-ink-50"
      {...props}
    />
  ),
  p: ({ children, ...props }) => (
    <p className="mt-4 longform text-ink-200" {...props}>
      {autoLinkTerms(children, locale)}
    </p>
  ),
  ul: (props) => (
    <ul
      className="mt-4 list-disc space-y-2 pl-6 longform text-ink-200"
      {...props}
    />
  ),
  ol: (props) => (
    <ol
      className="mt-4 list-decimal space-y-2 pl-6 longform text-ink-200"
      {...props}
    />
  ),
  // Line height, breaking and hyphenation come from the list (`longform`).
  li: ({ children, ...props }) => (
    <li {...props}>{autoLinkTerms(children, locale)}</li>
  ),
  strong: ({ children, ...props }) => (
    <strong className="font-semibold text-ink-50" {...props}>
      {autoLinkTerms(children, locale)}
    </strong>
  ),
  a: ({ href = "", ...props }) =>
    href.startsWith("/") ? (
      <Link href={href} className={proseLinkClass} {...props} />
    ) : (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={proseLinkClass}
        {...props}
      />
    ),
  blockquote: (props) => (
    <blockquote
      className="mt-6 border-l-2 border-ink-500/50 pl-4 text-ink-300 italic"
      {...props}
    />
  ),
  code: (props) => (
    <code
      className="rounded bg-ink-700 px-1.5 py-0.5 font-mono text-[0.85em] text-ink-100"
      {...props}
    />
  ),
  // Focusable: a keyboard has no other way to scroll a long line sideways.
  pre: (props) => (
    <pre
      tabIndex={0}
      className="mt-6 overflow-x-auto rounded-xl border border-ink-600 bg-ink-850 p-4 font-mono text-sm text-ink-200 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
      {...props}
    />
  ),
  hr: () => <hr className="my-10 border-ink-600" />,
  table: (props) => <Table {...props} />,
  thead: (props) => <TableHeader {...props} />,
  tbody: (props) => <TableBody {...props} />,
  tr: (props) => <TableRow {...props} />,
  th: (props) => <TableHead {...props} />,
  td: ({ children, ...props }) => (
    <TableCell {...props}>{autoLinkTerms(children, locale)}</TableCell>
  ),
  Callout: (props: React.ComponentProps<typeof Callout>) => (
    <Callout {...props} locale={locale} />
  ),
  AppCallout: (
    props: Omit<React.ComponentProps<typeof AppCallout>, "locale">,
  ) => <AppCallout {...props} locale={locale} />,
  // <AppDemo id="set-row" />: a still figure here, the live component in the
  // app. An unknown id throws (`lib/docs/app-demos.test.ts` catches it first).
  AppDemo: ({ id }: { id: string }) => <AppDemo id={id} locale={locale} />,
  // <NearbyLinks place="gym" /> at the end of a section the reader acts on in
  // person. An unknown place throws, like an unknown AppCallout feature
  // (`lib/docs/nearby-links.test.ts` catches it first).
  NearbyLinks: ({ place }: { place: string }) => {
    if (!isNearbyPlace(place))
      throw new Error(
        `NearbyLinks: unknown place "${place}" in the "${slug}" guide; use one of NEARBY_PLACES (lib/nearby.ts).`,
      );
    return <NearbyLinks places={[place]} surface={slug} className="my-6" />;
  },
  MuscleBadge,
  Term: ({ id, children }: { id: string; children: React.ReactNode }) => (
    <Term id={id} locale={locale}>
      {children}
    </Term>
  ),
});
