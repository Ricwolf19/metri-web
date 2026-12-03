import { cn } from "@/lib/utils";

/** A labelled fact in a `<dl>`: a mono kicker over its value. */
export const Fact = ({
  term,
  className,
  children,
}: {
  term: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <div className={cn("min-w-0", className)}>
    <dt className="font-mono text-[11px] leading-4 font-medium tracking-widest text-ink-500 uppercase">
      {term}
    </dt>
    <dd className="mt-1 min-w-0 text-sm text-ink-200">{children}</dd>
  </div>
);
