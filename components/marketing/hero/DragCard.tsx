"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";

import { DragIcon } from "@/components/icons";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Where cards can be dragged: the `xl` layout, where they float over the map. */
const DRAG_QUERY = "(min-width: 80rem)";
const STEP = 8;
const BIG_STEP = 40;

type Offset = { x: number; y: number };

/** The offset range that keeps the card's box inside the hero's. */
const clampTo = (card: HTMLElement, from: Offset, to: Offset): Offset => {
  const hero = card.closest("[data-hero]")?.getBoundingClientRect();
  if (!hero) return to;
  const box = card.getBoundingClientRect();
  const clamp = (v: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, v));
  return {
    x: Math.round(
      clamp(
        to.x,
        from.x + hero.left - box.left,
        from.x + hero.right - box.right,
      ),
    ),
    y: Math.round(
      clamp(
        to.y,
        from.y + hero.top - box.top,
        from.y + hero.bottom - box.bottom,
      ),
    ),
  };
};

/**
 * A glass card the reader can move anywhere in the hero, from `xl` up: by
 * mouse or pen anywhere on it, or by keyboard from its grip (arrows, Shift
 * for bigger steps, Escape puts it back). Touch never drags, so a swipe over
 * it scrolls the page. Nothing is stored: a reload puts every card back.
 * The owner shows "Drag me" beside the grip once per page, on the first
 * hover or focus (`onHint`, `hintOpen`).
 */
export const DragCard = ({
  title,
  hintOpen,
  onHint,
  onMoved,
  className,
  children,
}: {
  title: string;
  /** The one-time "Drag me" bubble is showing on this card. */
  hintOpen: boolean;
  /** A pointer or focus reached the card (the owner shows the hint once). */
  onHint: () => void;
  /** A keyboard move, in words, for the owner's live region. */
  onMoved: (message: string) => void;
  className?: string;
  children: ReactNode;
}) => {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    from: Offset;
  } | null>(null);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const helpId = useId();

  const canDrag = () => matchMedia(DRAG_QUERY).matches;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || e.button !== 0 || !canDrag()) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      from: offset,
    };
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !ref.current) return;
    // Clamp against the box as it was when the drag began.
    const to = { x: d.from.x + e.clientX - d.x, y: d.from.y + e.clientY - d.y };
    setOffset((now) => clampTo(ref.current!, now, to));
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
  };

  const describe = (o: Offset) =>
    o.x === 0 && o.y === 0
      ? t("hero.drag.home")
      : t("hero.drag.moved", { x: o.x, y: o.y });

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!ref.current) return;
    const step = e.shiftKey ? BIG_STEP : STEP;
    const move: Record<string, Offset> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    };
    if (e.key === "Escape") {
      if (offset.x === 0 && offset.y === 0) return;
      e.preventDefault();
      setOffset({ x: 0, y: 0 });
      onMoved(describe({ x: 0, y: 0 }));
      return;
    }
    const by = move[e.key];
    if (!by) return;
    e.preventDefault();
    const next = clampTo(ref.current, offset, {
      x: offset.x + by.x,
      y: offset.y + by.y,
    });
    setOffset(next);
    onMoved(describe(next));
  };

  return (
    <div
      ref={ref}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch" && canDrag()) onHint();
      }}
      data-dragging={dragging || undefined}
      className={cn(
        "group/drag rounded-xl border border-ink-500/35 bg-ink-800/65 p-3.5 shadow-[0_24px_50px_-22px_rgb(0_0_0/0.9)] backdrop-blur-lg backdrop-saturate-150",
        "xl:cursor-grab xl:select-none xl:data-dragging:z-30 xl:data-dragging:scale-[1.03] xl:data-dragging:cursor-grabbing xl:data-dragging:border-ink-500/60 xl:data-dragging:shadow-[0_36px_70px_-24px_rgb(0_0_0/0.95)]",
        dragging
          ? "transition-[scale,box-shadow] duration-150"
          : "transition-[translate,scale,box-shadow] duration-200 ease-out",
        className,
      )}
      style={{ translate: `${offset.x}px ${offset.y}px` }}
    >
      <div className="relative">
        <button
          type="button"
          aria-roledescription={t("hero.drag.role")}
          aria-label={t("hero.drag.label", { card: title })}
          aria-describedby={helpId}
          onKeyDown={onKeyDown}
          onFocus={onHint}
          className="absolute -top-1.5 -right-1.5 hidden h-7 w-7 cursor-[inherit] items-center justify-center rounded-md text-ink-400 transition-colors group-hover/drag:text-ink-200 hover:bg-ink-700 focus-visible:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:outline-none xl:flex"
        >
          <DragIcon size={15} />
        </button>
        <DragHint open={hintOpen} />
        <span id={helpId} className="sr-only">
          {t("hero.drag.help")}
        </span>
        {children}
      </div>
    </div>
  );
};

/** The one-time "Drag me" bubble, beside a card's grip. */
const DragHint = ({ open }: { open: boolean }) => {
  const { t } = useI18n();
  return (
    <span
      aria-hidden
      data-open={open || undefined}
      className="pointer-events-none absolute -top-9 right-0 z-10 hidden translate-y-1 rounded-full bg-ink-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-ink-950 opacity-0 shadow-lg transition-[opacity,translate] duration-200 ease-out data-open:translate-y-0 data-open:opacity-100 xl:block"
    >
      {t("hero.drag.hint")}
    </span>
  );
};
