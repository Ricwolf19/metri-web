import { cn } from "@/lib/utils";

/** A 12-point rosette; its round stroke softens the points into scallops. */
const ROSETTE =
  "M12 1.6L14.3 3.4L17.2 2.99L18.29 5.71L21.01 6.8L20.6 9.7L22.4 12L20.6 14.3L21.01 17.2L18.29 18.29L17.2 21.01L14.3 20.6L12 22.4L9.7 20.6L6.8 21.01L5.71 18.29L2.99 17.2L3.4 14.3L1.6 12L3.4 9.7L2.99 6.8L5.71 5.71L6.8 2.99L9.7 3.4Z";

const SIZES = {
  sm: { box: "size-9 text-sm", badge: "-right-1 -bottom-1 size-[18px] p-0.5" },
  lg: { box: "size-14 text-xl", badge: "-right-1 -bottom-1 size-6 p-[3px]" },
} as const;

/**
 * A person's round avatar: their photo, else the first letter of their name
 * (or email). A verified account gets the brand check badge on its lower
 * right corner, the way a social profile marks one. `className` sets the
 * box's border and colours; `surfaceClassName` paints the disc under the
 * badge in the colour behind the avatar (`bg-ink-900`, `bg-ink-850`), so the
 * badge reads as cut out of the photo.
 */
export const Avatar = ({
  name,
  email,
  image,
  verifiedLabel = null,
  size = "sm",
  className,
  surfaceClassName = "bg-ink-900",
}: {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  /** The badge's accessible name; null draws no badge. */
  verifiedLabel?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
  surfaceClassName?: string;
}) => {
  const initial = (name || email || "?").trim().charAt(0).toUpperCase();

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full border font-semibold",
        SIZES[size].box,
        className,
      )}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          // A provider's photo (Google, GitHub) needn't learn which page shows it.
          referrerPolicy="no-referrer"
          className="size-full rounded-full object-cover"
        />
      ) : (
        initial
      )}
      {verifiedLabel && (
        <span
          role="img"
          aria-label={verifiedLabel}
          title={verifiedLabel}
          className={cn(
            "absolute flex rounded-full",
            SIZES[size].badge,
            surfaceClassName,
          )}
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-full">
            <path
              d={ROSETTE}
              className="fill-brand stroke-brand"
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <path
              d="M7.6 12.4l3 3 5.8-6.2"
              fill="none"
              className="stroke-brand-contrast"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </span>
  );
};
