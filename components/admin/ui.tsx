import { InfoTitle } from "@/components/admin/InfoTitle";
import type { ExplainerId } from "@/lib/analytics/explainers";
import { cn } from "@/lib/utils";

/** Section page header: the section path and source as a mono kicker, the
 * title, a short description. Static, so it renders before any data. */
export const PageHeader = ({
  kicker,
  title,
  description,
}: {
  kicker?: string;
  title: string;
  description: string;
}) => (
  <header className="mb-8">
    {kicker ? (
      <p className="font-mono text-[11px] font-medium tracking-widest text-ink-500 uppercase">
        {kicker}
      </p>
    ) : null}
    <h1 className={cn("text-2xl font-bold text-ink-50", kicker && "mt-1.5")}>
      {title}
    </h1>
    <p className="mt-1 max-w-2xl text-sm text-ink-300">{description}</p>
  </header>
);

/** A count with thousands separators, the admin's one number format. */
export const fmt = (n: number) => n.toLocaleString("en-US");

/** Titled surface for charts and grouped figures. The title row (title, ⓘ,
 * `aside`) and subtitle are static; a body that waits on data wraps itself in
 * a Suspense (`SourceCard` does), so the title never does. */
export const Card = ({
  title,
  subtitle,
  info,
  aside,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  /** The card's explainer (`lib/analytics/explainers`), drawn as an ⓘ. */
  info?: ExplainerId;
  /** Beside the title, e.g. a source badge. */
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) => (
  <section
    className={cn(
      "min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5",
      className,
    )}
  >
    <div className="flex items-start justify-between gap-3">
      <InfoTitle
        title={title}
        info={info}
        className="text-sm font-semibold text-ink-100"
      />
      {aside}
    </div>
    {subtitle ? (
      <p className="mt-0.5 text-xs text-ink-400">{subtitle}</p>
    ) : null}
    <div className="mt-4">{children}</div>
  </section>
);

/** A bare card surface with no title row; `min-w-0`, so a wide child
 * scrolls inside it instead of widening the page. */
export const Panel = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    className={cn(
      "min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5",
      className,
    )}
  >
    {children}
  </div>
);

/** A titled group of cards on a page: an h2, a line of description, then
 * the body (the release board, a user's page, each Sentry project). */
export const Section = ({
  title,
  description,
  children,
}: {
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section className="min-w-0">
    <h2 className="text-base font-semibold text-ink-100">{title}</h2>
    <p className="mt-1 max-w-2xl text-sm text-ink-400">{description}</p>
    <div className="mt-4">{children}</div>
  </section>
);

export const Placeholder = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm text-ink-400">{children}</p>
);

/** Renders `children` with a promise's value: the async step a static card
 * frame waits on inside its own Suspense. */
export const Await = async <T,>({
  data,
  children,
}: {
  data: Promise<T>;
  children: (value: T) => React.ReactNode;
}) => children(await data);
