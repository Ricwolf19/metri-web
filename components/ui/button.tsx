import { cva, type VariantProps } from "class-variance-authority";

import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

/**
 * shadcn-style button — owned in-repo and themed with Metri's ink/accent tokens
 * (not shadcn's --background palette). Export `buttonVariants` so links can be
 * styled as buttons: `<Link className={buttonVariants({ variant: "outline" })}>`.
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-field font-semibold whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 focus-visible:outline-none active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-ink-50 text-ink-900 hover:bg-ink-200",
        brand: "bg-brand text-brand-contrast hover:bg-brand/90",
        secondary:
          "border border-ink-600 bg-ink-800 text-ink-50 hover:border-ink-500/50 hover:bg-ink-700",
        outline:
          "border border-ink-600 text-ink-100 hover:border-ink-500/50 hover:bg-ink-800",
        ghost: "text-ink-200 hover:bg-ink-800 hover:text-ink-50",
        destructive: "bg-red-600 text-white hover:bg-red-700",
      },
      size: {
        sm: "h-9 px-3.5 text-sm",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-9 w-9",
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
    className={cn(
      buttonVariants({ variant, size }),
      loading && "relative",
      className,
    )}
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
