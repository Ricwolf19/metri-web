import Link from "next/link";

import { ArrowRightIcon, CheckIcon, type IconProps } from "@/components/icons";
import { FlowStartButton } from "@/components/shared/FlowStart";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/*
 * The building blocks of a step flow's intro (the knowledge check, the
 * roadmap): what the reader sees before starting. Server-rendered and without
 * hooks, so the intro is in the page's HTML: it is the flow's Suspense
 * fallback and what the flow shows until someone presses Start (`FlowStart`
 * turns its button on).
 */

/** A count, or a plain feature (`value: null`, drawn as a check mark).
 * `about` marks an estimate: a "~" on screen, the word for screen readers. */
type Fact = { value: string | null; label: string; about?: string };

/** The flow's numbers in one strip under the page's lead: two by two on a
 * phone, one row from `sm`. Exactly four, which both layouts are drawn for. */
export const IntroFacts = ({
  facts,
  className,
}: {
  facts: readonly [Fact, Fact, Fact, Fact];
  className?: string;
}) => (
  <ul
    className={cn(
      "grid grid-cols-2 gap-px overflow-hidden rounded-card border border-ink-600 bg-ink-600 sm:grid-cols-4",
      className,
    )}
  >
    {facts.map(({ value, label, about }) => (
      <li
        key={label}
        className="flex min-w-0 flex-col items-center gap-1 bg-ink-850 px-3 py-3 text-center sm:py-4"
      >
        <span className="flex h-8 items-center font-mono text-2xl font-semibold text-ink-50">
          {about ? (
            <>
              <span aria-hidden>~</span>
              <span className="sr-only">{about} </span>
            </>
          ) : null}
          {value ?? <CheckIcon size={24} aria-hidden className="text-brand" />}
        </span>
        <span className="font-mono text-[11px] leading-tight tracking-wide [overflow-wrap:anywhere] text-ink-400 uppercase">
          {label}
        </span>
      </li>
    ))}
  </ul>
);

/** From `lg`, the copy and Start on the left and the preview of the result
 * on the right; stacked below it, Start first, so it is near the top. */
export const IntroLayout = ({
  main,
  aside,
}: {
  main: React.ReactNode;
  aside: React.ReactNode;
}) => (
  <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12">
    <div className="min-w-0 space-y-10">{main}</div>
    <div className="min-w-0 space-y-6">{aside}</div>
  </div>
);

/** A small mono label over a part of the intro. */
export const IntroLabel = ({
  as: Tag = "p",
  className,
  children,
}: {
  as?: "p" | "h2" | "h3";
  className?: string;
  children: React.ReactNode;
}) => (
  <Tag
    className={cn(
      "font-mono text-[11px] font-medium tracking-widest text-ink-400 uppercase",
      className,
    )}
  >
    {children}
  </Tag>
);

/** Start, the one quiet way to the sibling flow, and where the result will
 * live (true for a visitor and for an account alike: the intro is the same
 * for both). */
export const IntroStart = ({
  label,
  link,
  keptTitle,
  kept,
}: {
  label: string;
  link: { href: string; label: string };
  keptTitle: string;
  kept: { icon: React.ComponentType<IconProps>; text: string }[];
}) => (
  <Card className="p-5 sm:p-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
      <FlowStartButton className="w-full sm:w-auto">
        {label}
        <ArrowRightIcon size={18} />
      </FlowStartButton>
      {/* The arrow is inline, so it follows the last word when the link
          wraps on a phone. */}
      <Link
        href={link.href}
        className="group text-base font-medium text-ink-300 transition-colors hover:text-ink-50 sm:text-sm"
      >
        <span className="underline decoration-ink-500/60 underline-offset-4 transition-colors group-hover:decoration-brand">
          {link.label}
        </span>
        &nbsp;
        <ArrowRightIcon
          size={14}
          aria-hidden
          className="inline-block align-[-0.125em] transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </div>
    <div className="mt-5 border-t border-ink-700 pt-5">
      <IntroLabel as="h2">{keptTitle}</IntroLabel>
      <ul className="mt-3 space-y-3">
        {kept.map(({ icon: Icon, text }) => (
          <li
            key={text}
            className="flex gap-3 text-base leading-relaxed text-ink-300 sm:text-sm"
          >
            <Icon
              size={16}
              aria-hidden
              className="mt-1 shrink-0 text-ink-400 sm:mt-0.5"
            />
            <span className="min-w-0">{text}</span>
          </li>
        ))}
      </ul>
    </div>
  </Card>
);

/** "How it works": numbered steps on a rail. */
export const IntroSteps = ({
  title,
  steps,
}: {
  title: string;
  steps: { title: string; body: string }[];
}) => (
  <section>
    <h2 className="font-mono text-xs font-medium tracking-widest text-brand uppercase">
      {title}
    </h2>
    <ol className="mt-5 space-y-6">
      {steps.map((step, i) => (
        <li
          key={step.title}
          className="relative flex gap-4 before:absolute before:top-11 before:-bottom-4 before:left-[17.5px] before:w-px before:bg-ink-700 last:before:hidden"
        >
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-ink-600 bg-ink-800 font-mono text-xs font-semibold text-brand"
          >
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 pt-1.5">
            <h3 className="text-base font-semibold text-ink-50">
              {step.title}
            </h3>
            <p className="mt-1 text-base leading-relaxed text-ink-300 sm:text-sm">
              {step.body}
            </p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

/** "What you get": the shape of the result, drawn the way the result is. */
export const IntroPreview = ({
  kicker,
  title,
  body,
  children,
}: {
  kicker: string;
  title: string;
  body?: string;
  children: React.ReactNode;
}) => (
  <Card className="p-5 sm:p-6">
    <h2 className="font-mono text-xs font-medium tracking-widest text-brand uppercase">
      {kicker}
    </h2>
    <p className="mt-2 text-xl font-semibold tracking-tight text-balance text-ink-50">
      {title}
    </p>
    {body ? (
      <p className="mt-1 text-base text-ink-300 sm:text-sm">{body}</p>
    ) : null}
    <div className="mt-5">{children}</div>
  </Card>
);

/** One tile of the preview's grid (an area, a level, a phase): a list item,
 * so its grid is a `ul` or `ol`. */
export const IntroTile = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <li
    className={cn(
      "min-w-0 rounded-field border border-ink-600/70 bg-ink-900/40 px-3 py-2.5",
      className,
    )}
  >
    {children}
  </li>
);

/** A line of the preview that comes with every result. */
export const IntroPerk = ({ children }: { children: React.ReactNode }) => (
  <li className="flex gap-3 text-base leading-relaxed text-ink-200 sm:text-sm">
    <CheckIcon
      size={16}
      aria-hidden
      className="mt-1 shrink-0 text-brand sm:mt-0.5"
    />
    <span className="min-w-0">{children}</span>
  </li>
);
