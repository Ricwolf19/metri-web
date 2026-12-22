"use client";

import * as Nav from "@radix-ui/react-navigation-menu";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ArrowRightIcon, ChevronRightIcon } from "@/components/icons";
import { PopularLegend, PopularMark } from "@/components/layout/PopularMark";
import {
  isCurrentLink,
  isCurrentSection,
  type MenuLink,
  type MenuSection,
} from "@/components/layout/site-nav";
import { cn } from "@/lib/utils";

const triggerClass = (active: boolean) =>
  cn(
    "group relative flex items-center gap-1.5 rounded-full px-3 py-2 font-mono text-xs font-medium tracking-wider uppercase transition-colors duration-150 outline-none",
    "hover:bg-ink-800/80 data-[state=open]:bg-ink-800/80",
    "focus-visible:ring-2 focus-visible:ring-brand/55",
    active
      ? "text-ink-50"
      : "text-ink-400 hover:text-ink-100 data-[state=open]:text-ink-100",
  );

const Underline = ({ active }: { active: boolean }) => (
  <span
    aria-hidden
    className={cn(
      "absolute inset-x-3 -bottom-[5px] h-0.5 origin-left rounded-full bg-brand transition-transform duration-300",
      active ? "scale-x-100" : "scale-x-0",
    )}
  />
);

/** A panel's width by how many columns it lays out, kept 1rem off each
 * edge of the page. */
const panelWidth = (columns: number) =>
  columns >= 3
    ? "w-[min(46rem,calc(100vw-2rem))]"
    : columns === 2
      ? "w-[min(32rem,calc(100vw-2rem))]"
      : "w-80";

const NavAnchor = ({
  link,
  current,
  className,
  children,
}: {
  link: Pick<MenuLink, "href" | "external">;
  current: boolean;
  className: string;
  children: React.ReactNode;
}) => (
  <Nav.Link asChild active={current}>
    {link.external ? (
      <a
        href={link.href}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {children}
      </a>
    ) : (
      <Link
        href={link.href}
        aria-current={current ? "page" : undefined}
        className={className}
      >
        {children}
      </Link>
    )}
  </Nav.Link>
);

/** One row in an open panel: icon and name, and in a one-column panel a
 * line on what it is. A popular entry carries the star after its name. */
const PanelLink = ({
  link,
  current,
  compact,
}: {
  link: MenuLink;
  current: boolean;
  compact: boolean;
}) => {
  const Icon = link.icon;
  return (
    <NavAnchor
      link={link}
      current={current}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-2.5 transition-colors outline-none hover:bg-ink-800 focus-visible:bg-ink-800 focus-visible:ring-2 focus-visible:ring-brand/55",
        compact ? "py-1.5" : "py-2.5",
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-lg transition-colors",
          compact ? "size-7" : "size-9",
          current
            ? "bg-brand/15 text-brand"
            : "bg-ink-800 text-ink-400 group-hover:text-brand",
        )}
      >
        <Icon size={compact ? 15 : 18} />
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block text-sm font-medium [overflow-wrap:anywhere]",
            current ? "text-ink-50" : "text-ink-200 group-hover:text-ink-50",
          )}
        >
          {link.label}
          {link.popular ? (
            <PopularMark className="ml-1.5 align-[0.05em]" />
          ) : null}
        </span>
        {link.description && !compact ? (
          <span className="mt-0.5 block text-xs leading-snug text-ink-400">
            {link.description}
          </span>
        ) : null}
      </span>
    </NavAnchor>
  );
};

/** A quick link on a panel's closing row: a small pill. */
const QuickLink = ({ link, current }: { link: MenuLink; current: boolean }) => {
  const Icon = link.icon;
  return (
    <NavAnchor
      link={link}
      current={current}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/55",
        current
          ? "border-brand/40 bg-brand/10 text-ink-50"
          : "border-ink-700 text-ink-200 hover:border-ink-600 hover:bg-ink-800 hover:text-ink-50",
      )}
    >
      <Icon
        size={14}
        className={cn(
          "shrink-0",
          current ? "text-brand" : "text-ink-400 group-hover:text-brand",
        )}
      />
      {link.label}
      {link.popular ? <PopularMark /> : null}
    </NavAnchor>
  );
};

/**
 * Where the frame goes: the open trigger's centre and the bar's left edge,
 * both from the bar, and the page's width without its scrollbar, as CSS
 * variables on the bar's root (read by `nav-panel` in `globals.css`). Set
 * straight on the element, in the same frame as the change of panel, so the
 * frame never shows a step at its old place.
 */
const place = (root: HTMLElement | null, trigger?: HTMLElement) => {
  if (!root || !trigger) return;
  const bar = root.getBoundingClientRect();
  const box = trigger.getBoundingClientRect();
  root.style.setProperty(
    "--nav-center",
    `${box.left + box.width / 2 - bar.left}px`,
  );
  root.style.setProperty("--nav-root-left", `${bar.left}px`);
  root.style.setProperty(
    "--nav-page",
    `${document.documentElement.clientWidth}px`,
  );
};

/**
 * The site menu from `md` up: Tools, Learn and App open a panel on hover,
 * focus or click (Radix Navigation Menu: arrow keys, Escape, a short open
 * delay, and a grace period so crossing to the panel doesn't close it); the
 * roadmap is a plain link.
 *
 * One panel frame serves every section, as on stripe.com: it opens under the
 * trigger, and moving to the next trigger doesn't close it but morphs it,
 * gliding sideways to sit under that trigger (kept 1rem off the page's
 * edges) while it eases to the next panel's size, the old content sliding
 * out and the new one in from the side you moved toward, and a caret riding
 * along on top. The glide and the caret's ride only run between two open
 * panels (`data-glide` on the root), so a first open lands in place. CSS
 * only: `nav-panel`, `nav-caret` and `animate-panel-swap` in `globals.css`.
 */
export const DesktopNav = ({
  sections,
  pathname,
  label,
}: {
  sections: MenuSection[];
  pathname: string;
  label: string;
}) => {
  const [open, setOpen] = useState("");
  const rootRef = useRef<HTMLElement>(null);
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  // When a panel opened. Hovering opens it, and the click that usually
  // follows would toggle it shut again; a mouse click within a second of
  // opening is taken as "yes, this one", not "close".
  const openedAt = useRef(0);
  const keepOnClick = (id: string) => (e: React.MouseEvent) => {
    if (
      e.detail > 0 &&
      open === id &&
      performance.now() - openedAt.current < 1000
    )
      e.preventDefault();
  };

  useEffect(() => {
    if (!open) return;
    const onResize = () => place(rootRef.current, triggers.current.get(open));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);

  return (
    <Nav.Root
      ref={rootRef}
      aria-label={label}
      delayDuration={100}
      skipDelayDuration={400}
      value={open}
      onValueChange={(next) => {
        const root = rootRef.current;
        if (root) {
          // Glide only from one open panel to another.
          if (open && next) root.dataset.glide = "";
          else if (next) delete root.dataset.glide;
        }
        if (next) {
          openedAt.current = performance.now();
          place(root, triggers.current.get(next));
        }
        setOpen(next);
      }}
      className="relative hidden justify-self-center md:block"
    >
      <Nav.List className="flex items-center gap-0.5">
        {sections.map((section) => {
          const active = isCurrentSection(pathname, section);
          if (section.href)
            return (
              <Nav.Item key={section.id}>
                <Nav.Link asChild active={active}>
                  <Link
                    href={section.href}
                    aria-current={active ? "page" : undefined}
                    className={triggerClass(active)}
                  >
                    {section.label}
                    <Underline active={active} />
                  </Link>
                </Nav.Link>
              </Nav.Item>
            );
          const wide = section.columns.length > 1;
          const popular = [
            ...section.columns.flatMap((c) => c.links),
            ...(section.quick ?? []),
          ].some((l) => l.popular);
          return (
            <Nav.Item key={section.id} value={section.id}>
              <Nav.Trigger
                ref={(node) => {
                  if (node) triggers.current.set(section.id, node);
                  else triggers.current.delete(section.id);
                }}
                className={triggerClass(active)}
                onClick={keepOnClick(section.id)}
              >
                {section.label}
                <ChevronRightIcon
                  size={12}
                  aria-hidden
                  className="rotate-90 transition-transform duration-200 group-data-[state=open]:-rotate-90"
                />
                <Underline active={active} />
              </Nav.Trigger>
              <Nav.Content className="absolute top-0 left-0 animate-panel-swap">
                <div className={cn("p-3", panelWidth(section.columns.length))}>
                  <div
                    className={cn(
                      "grid gap-x-4 gap-y-3",
                      section.columns.length >= 3 && "grid-cols-3",
                      section.columns.length === 2 && "grid-cols-2",
                    )}
                  >
                    {section.columns.map((column, i) => (
                      <div key={column.title ?? i} className="min-w-0">
                        {column.title ? (
                          <p className="px-2.5 pt-1 pb-2 font-mono text-[11px] tracking-widest text-ink-500 uppercase">
                            {column.title}
                          </p>
                        ) : null}
                        <ul className="grid gap-0.5">
                          {column.links.map((link) => (
                            <li key={link.href}>
                              <PanelLink
                                link={link}
                                compact={wide}
                                current={
                                  !link.external &&
                                  isCurrentLink(pathname, link.href)
                                }
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  {section.more || section.quick ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-ink-700 px-1 pt-3">
                      {section.quick?.map((link) => (
                        <QuickLink
                          key={link.href}
                          link={link}
                          current={isCurrentLink(pathname, link.href)}
                        />
                      ))}
                      {popular && !section.quick ? (
                        <PopularLegend className="px-1.5" />
                      ) : null}
                      {section.more ? (
                        <Nav.Link asChild>
                          <Link
                            href={section.more.href}
                            className="group ml-auto flex items-center gap-2 rounded-full px-2.5 py-1.5 text-sm font-semibold text-brand outline-none hover:bg-brand/10 focus-visible:ring-2 focus-visible:ring-brand/55"
                          >
                            {section.more.label}
                            <ArrowRightIcon
                              size={15}
                              className="transition-transform group-hover:translate-x-0.5"
                            />
                          </Link>
                        </Nav.Link>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </Nav.Content>
            </Nav.Item>
          );
        })}
        {/* The caret: Radix moves it under the open trigger; it rides along
          only between two open panels, like the frame. */}
        <Nav.Indicator className="top-full z-[60] flex h-2 nav-caret items-end justify-center">
          <span className="relative top-[5px] size-2.5 rotate-45 rounded-tl-[2px] border-t border-l border-ink-600 bg-ink-850" />
        </Nav.Indicator>
      </Nav.List>
      {/* The frame, under the bar's left edge and moved by `nav-panel` to
        sit under the open trigger. It takes the open content's size. */}
      <div className="absolute top-full left-0 z-50">
        <Nav.Viewport className="relative mt-2 h-(--radix-navigation-menu-viewport-height) w-(--radix-navigation-menu-viewport-width) origin-top nav-panel animate-pop overflow-hidden rounded-card border border-ink-600 bg-ink-850 shadow-2xl" />
      </div>
    </Nav.Root>
  );
};
