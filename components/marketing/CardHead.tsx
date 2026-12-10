import type { IconProps } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * A landing card's head: an icon tile and a mono kicker on one line, then
 * the title and an optional lead. `lg` heads the web beat's two big cards
 * and the start beat's; `md` the smaller ways in and the evidence beat.
 */
export const CardHead = ({
  icon: Icon,
  eyebrow,
  title,
  body,
  size = "lg",
}: {
  icon: React.ComponentType<IconProps>;
  eyebrow: string;
  title: string;
  body?: string;
  size?: "lg" | "md";
}) => (
  <>
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-field border border-brand/30 bg-brand/10 text-brand",
          size === "lg" ? "h-11 w-11" : "h-9 w-9",
        )}
      >
        <Icon size={size === "lg" ? 22 : 18} />
      </span>
      <span className="min-w-0 font-mono text-xs tracking-widest text-ink-400 uppercase">
        {eyebrow}
      </span>
    </div>
    <h3
      className={cn(
        "font-bold tracking-tight text-balance text-ink-50",
        size === "lg" ? "mt-5 text-2xl" : "mt-4 text-lg",
      )}
    >
      {title}
    </h3>
    {body ? (
      <p
        className={cn(
          "mt-2 text-pretty text-ink-300",
          size === "md" && "sm:text-sm",
        )}
      >
        {body}
      </p>
    ) : null}
  </>
);
