import { cn } from "@/lib/utils";

/** Themed text input in ink tokens. 16px on phones: iOS Safari zooms the
 * page into any field set smaller when it takes focus. */
export const Input = ({
  className,
  type = "text",
  ...props
}: React.ComponentProps<"input">) => (
  <input
    type={type}
    data-slot="input"
    className={cn(
      "h-11 w-full rounded-field border border-ink-600 bg-ink-900 px-4 text-base text-ink-50 transition-colors sm:text-sm",
      "placeholder:text-ink-400",
      "focus-visible:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none",
      "aria-invalid:border-red-500/70 aria-invalid:ring-red-500/20",
      "disabled:cursor-not-allowed disabled:opacity-60",
      className,
    )}
    {...props}
  />
);
