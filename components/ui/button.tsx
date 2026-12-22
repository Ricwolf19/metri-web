import { cva, type VariantProps } from "class-variance-authority";

import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

/**
 * shadcn-style button — owned in-repo and themed with Metri's ink/brand tokens
 * (not shadcn's --background palette). Export `buttonVariants` so links can be
 * styled as buttons: `<Link className={buttonVariants({ variant: "outline" })}>`.
 *
 * The scale follows supabase.com's: compact faces, a 14 px medium-weight
 * label (13 px at `sm`), the field radius, a 1 px border on every variant (so
 * a bordered and a borderless button of one size match), and a quiet hover.
 * `sm` 32 px is for headers, toolbars and rows; `md` 36 px is the default;
 * `lg` 40 px is a page's call to action. On a touch screen an invisible
 * `::after` stretches the tap area to 44 px tall without moving the layout.
 */
export const buttonVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center rounded-field border font-medium whitespace-nowrap transition-[color,background-color,border-color] duration-150 select-none focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-full pointer-coarse:after:min-h-11 pointer-coarse:after:-translate-y-1/2",
  {
    variants: {
      variant: {
        primary:
          "border-ink-50 bg-ink-50 text-ink-900 hover:border-ink-200 hover:bg-ink-200",
        brand:
          "border-brand/45 bg-brand/15 text-ink-50 hover:border-brand/70 hover:bg-brand/25",
        secondary:
          "border-ink-600 bg-ink-800 text-ink-50 hover:border-ink-500/50 hover:bg-ink-700",
        outline:
          "border-ink-600 bg-transparent text-ink-100 hover:border-ink-500/50 hover:bg-ink-800 hover:text-ink-50",
        ghost:
          "border-transparent text-ink-200 hover:bg-ink-800 hover:text-ink-50",
        destructive:
          "border-red-500/50 bg-red-500/15 text-red-100 hover:border-red-500/75 hover:bg-red-500/25",
      },
      size: {
        sm: "h-8 gap-1.5 px-3 text-[0.8125rem]",
        md: "h-9 gap-2 px-3.5 text-sm",
        lg: "h-10 gap-2 px-4.5 text-sm",
        icon: "size-9",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** While a request is in flight: a spinner takes the label's place (the
     * label stays, invisible, so the button keeps its size and its accessible
     * name) and the button is disabled. */
    loading?: boolean;
  };

export const Button = ({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) => (
  <button
    className={cn(buttonVariants({ variant, size }), className)}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    {...props}
  >
    {loading ? (
      <>
        <span className="inline-flex items-center justify-center gap-[inherit] opacity-0">
          {children}
        </span>
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner size="sm" />
        </span>
      </>
    ) : (
      children
    )}
  </button>
);
