"use client";

import type { ReactNode } from "react";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut, Menu, Search, X } from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";

import { AdminPageSearch } from "@/components/admin/shell/AdminPageSearch";
import {
  adminNavigation,
  isNavItemActive,
} from "@/components/admin/shell/navigation";
import ThemeToggleButton from "@/components/ThemeToggleButton";

const spring = { type: "spring", stiffness: 380, damping: 36 } as const;
const iconButton =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors";

function Menus({
  id,
  onNavigate,
  onSignOut,
  close,
}: {
  id: string;
  onNavigate?: () => void;
  onSignOut: () => void;
  close?: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[30px] bg-egp-green-darker text-white dark:bg-gray-800">
      <div className="flex shrink-0 items-center justify-between gap-3 px-6 pb-4 pt-6">
        <Link href="/admin/dashboard" onClick={onNavigate}>
          <Image
            priority
            alt="EGP Aesthetics admin"
            className="h-6 w-[168px] object-contain object-left"
            height={64}
            src="/images/site/logo-white.png"
            width={452}
          />
        </Link>
        {close}
      </div>
      <nav
        aria-label="Admin navigation"
        className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:none]"
      >
        <LayoutGroup id={id}>
          {adminNavigation.map((group) => (
            <div key={group.label} className="pt-4">
              <p className="m-0 px-4 pb-1.5 text-[13px] text-brand-300">
                {group.label}
              </p>
              <ul className="m-0 list-none p-0">
                {group.items.map((item) => {
                  const active = isNavItemActive(pathname, item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex min-h-[44px] items-center gap-3 rounded-full px-4 text-[15px] transition-colors ${active ? "font-medium text-ink" : "text-brand-100 hover:bg-white/10 hover:text-white"}`}
                        href={item.href}
                        onClick={onNavigate}
                      >
                        {active && (
                          <motion.span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full bg-egp-beige"
                            layoutId="active-page"
                            transition={spring}
                          />
                        )}
                        <item.icon
                          aria-hidden="true"
                          className="relative h-[19px] w-[19px] shrink-0 transition-transform duration-300 ease-egp group-hover:scale-110"
                          strokeWidth={1.6}
                        />
                        <span className="relative">{item.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </LayoutGroup>
      </nav>
      <div className="shrink-0 border-t border-white/10 p-3">
        <button
          className="flex min-h-[44px] w-full items-center gap-3 rounded-full px-4 text-[15px] text-brand-100 transition-colors hover:bg-white/10 hover:text-white"
          type="button"
          onClick={onSignOut}
        >
          <LogOut
            aria-hidden="true"
            className="h-[19px] w-[19px]"
            strokeWidth={1.6}
          />
          Sign out
        </button>
      </div>
    </div>
  );
}

/** Menu, top bar and page transition around every admin page. */
export function AdminShell({
  children,
  onSignOut,
}: {
  children: ReactNode;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const changeSearch = useCallback((open: boolean) => {
    setSearchOpen(open);
    if (open) setMenuOpen(false);
  }, []);
  const current = adminNavigation
    .flatMap((group) => group.items)
    .find((item) => isNavItemActive(pathname, item.href));

  // Let keyboard users close the mobile menu with Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-gray-950 dark:text-gray-100">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white"
        href="#admin-main"
      >
        Skip to main content
      </a>

      <aside className="fixed inset-y-3 left-3 z-40 hidden w-64 lg:block">
        <Menus id="desktop" onSignOut={onSignOut} />
      </aside>

      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              animate={{ opacity: 1 }}
              aria-hidden="true"
              className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              animate={{ x: 0 }}
              aria-label="Menu"
              aria-modal="true"
              className="absolute inset-y-2 left-2 w-[min(300px,calc(100vw-56px))]"
              exit={{ x: "-110%" }}
              initial={reduced ? false : { x: "-110%" }}
              role="dialog"
              transition={spring}
            >
              <Menus
                close={
                  <button
                    autoFocus
                    aria-label="Close menu"
                    className={`${iconButton} -mr-2 hover:bg-white/10`}
                    type="button"
                    onClick={() => setMenuOpen(false)}
                  >
                    <X aria-hidden="true" className="h-5 w-5" />
                  </button>
                }
                id="mobile"
                onNavigate={() => setMenuOpen(false)}
                onSignOut={onSignOut}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="min-w-0 lg:pl-[280px]">
        <header className="sticky top-0 z-30 px-2 pt-2 sm:px-3 sm:pt-3 lg:pl-0">
          <div className="flex h-14 items-center gap-0.5 rounded-full bg-white/85 sm:h-16 sm:gap-1.5 pl-2 pr-2 shadow-sm backdrop-blur-xl dark:bg-gray-800/85 lg:pl-7">
            <button
              aria-expanded={menuOpen}
              aria-label="Open menu"
              className={`${iconButton} hover:bg-gray-100 dark:hover:bg-gray-700 lg:hidden`}
              type="button"
              onClick={() => setMenuOpen(true)}
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
            <div className="relative h-8 min-w-0 flex-1 overflow-hidden">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.h1
                  key={current?.href ?? "admin"}
                  animate={{ y: 0, opacity: 1 }}
                  className="m-0 truncate text-[19px] sm:text-[22px] font-light leading-8 tracking-[-0.02em]"
                  exit={{ y: reduced ? 0 : -26, opacity: 0 }}
                  initial={{ y: reduced ? 0 : 26, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  {current?.name ?? "Admin"}
                </motion.h1>
              </AnimatePresence>
            </div>
            <button
              aria-label="Find a page"
              className="flex h-11 min-w-[44px] items-center justify-center gap-2.5 rounded-full text-sm text-muted transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 md:bg-paper md:px-4 md:dark:bg-gray-700"
              type="button"
              onClick={() => changeSearch(true)}
            >
              <Search aria-hidden="true" className="h-[18px] w-[18px]" />
              <span className="hidden md:inline">Find a page</span>
              <kbd className="hidden rounded-full bg-white px-2 py-0.5 font-sans text-xs dark:bg-gray-800 md:inline">
                ⌘K
              </kbd>
            </button>
            <a
              aria-label="View website (opens in a new tab)"
              className="flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full text-sm text-muted transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 sm:px-4"
              href="/"
              rel="noopener noreferrer"
              target="_blank"
            >
              <ExternalLink aria-hidden="true" className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">View website</span>
            </a>
            <ThemeToggleButton />
          </div>
        </header>
        <main
          className="min-h-[calc(100vh-76px)] px-2 pb-10 pt-2.5 outline-none sm:pb-16 sm:px-5 sm:pt-7 lg:pl-2 lg:pr-6"
          id="admin-main"
          tabIndex={-1}
        >
          <motion.div
            key={pathname}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto min-w-0 max-w-[1560px]"
            initial={reduced ? false : { opacity: 0, y: 14 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            // A leftover transform would pin fixed dialogs to this box.
            transformTemplate={(_, generated) =>
              generated === "none" || generated.includes("translateY(0px)")
                ? "none"
                : generated
            }
          >
            {children}
          </motion.div>
        </main>
      </div>
      <AdminPageSearch open={searchOpen} onOpenChange={changeSearch} />
    </div>
  );
}

/** Shown while the sign-in is being checked; same outline as the real page. */
export function AdminShellLoading() {
  return (
    <div
      aria-label="Loading the admin panel"
      className="min-h-screen bg-paper dark:bg-gray-950"
      role="status"
    >
      <div className="fixed inset-y-3 left-3 hidden w-64 rounded-[30px] bg-egp-green-darker dark:bg-gray-800 lg:block" />
      <div className="animate-pulse space-y-4 p-3 lg:pl-[280px]">
        <div className="h-16 rounded-full bg-white dark:bg-gray-800" />
        <div className="h-56 rounded-4xl bg-white dark:bg-gray-800" />
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-40 rounded-4xl bg-white dark:bg-gray-800"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
