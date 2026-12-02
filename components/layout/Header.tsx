"use client";

import { invalidateListCache } from "listkit";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { SearchButton } from "@/components/command/SearchButton";
import {
  ArrowLeftIcon,
  BookmarkIcon,
  GearIcon,
  GithubIcon,
  InfoIcon,
  LogOutIcon,
  MenuIcon,
  ShieldIcon,
  StarIcon,
} from "@/components/icons";
import { DesktopNav } from "@/components/layout/DesktopNav";
import { LocaleToggle } from "@/components/layout/LocaleToggle";
import { Logo } from "@/components/layout/Logo";
import { MobileNav } from "@/components/layout/MobileNav";
import { buildSiteNav, type ToolNames } from "@/components/layout/site-nav";
import { UserMenu } from "@/components/layout/UserMenu";
import { Container } from "@/components/shared/Container";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/Spinner";
import { signOut, useSession } from "@/lib/auth/client";
import type { DocTitles } from "@/lib/docs/featured";
import { useI18n } from "@/lib/i18n";
import { isAdminPath, isAuthPath, routePath } from "@/lib/i18n/routes";
import { mobileAppReleases, webAppRepo } from "@/lib/site";
import { cn } from "@/lib/utils";

const iconButtonClass = buttonVariants({ variant: "secondary", size: "icon" });

const sheetRowClass =
  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-800 hover:text-ink-50";

const chipClass =
  "inline-flex items-center gap-2 rounded-full border border-ink-600 bg-ink-800 px-3 py-1.5 text-sm text-ink-200 transition-colors hover:border-ink-500/50 hover:text-ink-50";

/**
 * The site header. Every page gets the grouped menu (`site-nav.ts`: a
 * dropdown bar from `md` up, accordions in the phone drawer). On `/admin` it
 * stays the same, kept lean: an Admin badge, no locale switch (the area is
 * English only); the admin's own sections live in its sidebar
 * (`components/admin/nav.ts`). `toolNames` and `docTitles` come from the root
 * layout, read on the server so the calculator and guide content never ship
 * to the browser.
 */
export const Header = ({
  toolNames,
  docTitles,
}: {
  toolNames: ToolNames;
  docTitles: DocTitles;
}) => {
  const { t, locale } = useI18n();
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { data: session } = useSession();
  const [signingOut, setSigningOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin =
    (session?.user as { role?: string } | undefined)?.role === "admin";

  // A back/forward swipe changes the route under a non-modal drawer.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [pathname]);

  if (isAuthPath(pathname)) return null;

  // On /admin the menu stays the public one (a way back to the site); the
  // area's sections are its sidebar's.
  const adminArea = isAdminPath(pathname);
  const sections = buildSiteNav(t, locale, toolNames, docTitles);

  const signInHref = routePath("signIn", locale);
  const handleSignOut = () => {
    if (signingOut) return;
    setSigningOut(true);
    invalidateListCache();
    signOut().finally(() => router.refresh());
  };

  return (
    <header className="sticky top-0 z-50 border-b border-ink-600/60 bg-ink-900/80 backdrop-blur-lg">
      <Container className="flex h-16 items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-2 md:justify-self-start">
          <Logo />
          {adminArea && (
            <span className="rounded-md border border-brand/30 bg-brand/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-brand uppercase">
              Admin
            </span>
          )}
        </div>

        <DesktopNav
          sections={sections}
          pathname={pathname}
          label={t("nav.sections")}
        />

        <div className="flex items-center gap-2 md:justify-self-end">
          {/* Off on /admin like the locale switch; ⌘K still opens it there. */}
          {!adminArea && <SearchButton />}
          {!adminArea && <LocaleToggle />}

          {session ? (
            <UserMenu className="hidden sm:inline-flex" />
          ) : (
            <Link
              href={signInHref}
              className={cn(
                buttonVariants({ size: "sm" }),
                "hidden sm:inline-flex",
              )}
            >
              {t("nav.signIn")}
            </Link>
          )}

          {/* Phone menu: a top drawer. Non-modal + its own backdrop so the page
              underneath keeps its layout (no scroll-lock padding, no body
              pointer-events toggle), which is what used to shove the content. */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen} modal={false}>
            <SheetTrigger
              aria-label={t("nav.menu")}
              className={cn(iconButtonClass, "md:hidden")}
            >
              <MenuIcon size={18} />
            </SheetTrigger>
            <SheetContent side="top" backdrop className="gap-0 p-5 pb-6">
              <SheetTitle className="sr-only">{t("nav.menu")}</SheetTitle>
              {/* The logo is a plain link; close the drawer on the way out so
                  the home page is not left under an open menu. */}
              <div
                className="inline-flex"
                onClickCapture={() => setMenuOpen(false)}
              >
                <Logo />
              </div>

              <p className="mt-6 px-1 font-mono text-[11px] font-medium tracking-widest text-ink-500 uppercase">
                {t("nav.sections")}
              </p>
              <MobileNav
                sections={sections}
                pathname={pathname}
                label={t("nav.sections")}
              />

              <p className="mt-5 px-1 font-mono text-[11px] font-medium tracking-widest text-ink-500 uppercase">
                {t("nav.links")}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 px-1">
                {adminArea ? (
                  <>
                    <SheetClose asChild>
                      <Link
                        href={routePath("home", locale)}
                        className={chipClass}
                      >
                        <ArrowLeftIcon size={15} />
                        {t("nav.home")}
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <a
                        href={mobileAppReleases}
                        target="_blank"
                        rel="noreferrer"
                        className={chipClass}
                      >
                        <BookmarkIcon size={15} className="text-brand" />
                        {t("nav.changelog")}
                      </a>
                    </SheetClose>
                  </>
                ) : (
                  <>
                    <SheetClose asChild>
                      <Link
                        href={routePath("about", locale)}
                        className={chipClass}
                      >
                        <InfoIcon size={15} />
                        {t("footer.about")}
                      </Link>
                    </SheetClose>
                  </>
                )}
                <SheetClose asChild>
                  <a
                    href={webAppRepo}
                    target="_blank"
                    rel="noreferrer noopener"
                    className={chipClass}
                  >
                    <GithubIcon size={15} />
                    {t("nav.github")}
                  </a>
                </SheetClose>
              </div>

              <div className="mt-5 border-t border-ink-700 pt-4">
                {session ? (
                  <>
                    <div className="flex items-center gap-3 px-3 py-1.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-700 text-sm font-semibold text-ink-50 ring-2 ring-brand/70">
                        {(session.user.name || session.user.email)
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-ink-50">
                          {session.user.name}
                        </span>
                        <span className="block truncate text-xs text-ink-400">
                          {session.user.email}
                        </span>
                      </span>
                    </div>
                    <div className="mt-1 grid grid-cols-2 gap-1">
                      <SheetClose asChild>
                        <Link
                          href={routePath("account", locale)}
                          className={sheetRowClass}
                        >
                          <GearIcon size={17} className="text-ink-400" />
                          {t("nav.account")}
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link
                          href={routePath("activity", locale)}
                          className={sheetRowClass}
                        >
                          <StarIcon size={17} className="text-ink-400" />
                          {t("nav.activity")}
                        </Link>
                      </SheetClose>
                      {isAdmin && (
                        <SheetClose asChild>
                          <Link href="/admin" className={sheetRowClass}>
                            <ShieldIcon size={17} className="text-ink-400" />
                            {t("nav.admin")}
                          </Link>
                        </SheetClose>
                      )}
                      <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className={cn(sheetRowClass, "disabled:opacity-60")}
                      >
                        {signingOut ? (
                          <Spinner size="sm" />
                        ) : (
                          <LogOutIcon size={17} className="text-ink-400" />
                        )}
                        {signingOut ? t("nav.signingOut") : t("nav.signOut")}
                      </button>
                    </div>
                  </>
                ) : (
                  <SheetClose asChild>
                    <Link
                      href={signInHref}
                      className={cn(
                        buttonVariants({ variant: "brand", size: "lg" }),
                        "w-full",
                      )}
                    >
                      {t("nav.signIn")}
                    </Link>
                  </SheetClose>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
};
