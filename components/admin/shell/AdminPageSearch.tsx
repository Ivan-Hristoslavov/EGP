"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { adminNavigation } from "@/components/admin/shell/navigation";

const pages = adminNavigation.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.label })),
);

/** Type a few letters to jump to any admin page. Opens with Cmd/Ctrl + K. */
export function AdminPageSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);

    return pages.filter((page) => {
      const text =
        `${page.name} ${page.keywords ?? ""} ${page.group}`.toLowerCase();

      return words.every((word) => text.includes(word));
    });
  }, [query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setIndex(0);
    dialog.current?.querySelector("input")?.focus();

    return () => opener.current?.focus();
  }, [open]);

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            animate={{ opacity: 1 }}
            aria-hidden="true"
            className="absolute inset-0 bg-ink/45 backdrop-blur-sm"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            ref={dialog}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-label="Find a page"
            aria-modal="true"
            className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-gray-800"
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            initial={reduced ? false : { opacity: 0, y: -18, scale: 0.97 }}
            role="dialog"
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            onKeyDown={(event) => {
              if (event.key === "Escape") onOpenChange(false);
              if (event.key === "Tab") event.preventDefault();
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const step = event.key === "ArrowDown" ? 1 : -1;

                setIndex(
                  (current) =>
                    (current + step + results.length) %
                    Math.max(results.length, 1),
                );
              }
              if (event.key === "Enter" && results[index]) {
                event.preventDefault();
                go(results[index].href);
              }
            }}
          >
            <label className="flex items-center gap-3 px-6">
              <Search
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-gray-500 dark:text-gray-400"
              />
              <span className="sr-only">Find a page</span>
              <input
                aria-activedescendant={
                  results[index] ? `admin-page-${index}` : undefined
                }
                aria-controls="admin-page-results"
                aria-expanded="true"
                className="h-16 w-full min-w-0 border-0 bg-transparent text-lg text-ink outline-none placeholder:text-gray-500 dark:text-white dark:placeholder:text-gray-400"
                placeholder="Find a page"
                role="combobox"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setIndex(0);
                }}
              />
            </label>
            <ul
              className="m-0 max-h-[50vh] list-none overflow-y-auto border-t border-gray-100 p-2 dark:border-gray-700"
              id="admin-page-results"
              role="listbox"
            >
              {results.map((page, position) => (
                <li
                  key={page.href}
                  aria-selected={position === index}
                  className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl px-4 text-ink dark:text-white ${position === index ? "bg-egp-beige dark:bg-gray-700" : ""}`}
                  id={`admin-page-${position}`}
                  role="option"
                  onClick={() => go(page.href)}
                  onMouseMove={() => setIndex(position)}
                >
                  <page.icon
                    aria-hidden="true"
                    className="h-5 w-5"
                    strokeWidth={1.6}
                  />
                  <span className="font-medium">{page.name}</span>
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    {page.group}
                  </span>
                  {position === index && (
                    <CornerDownLeft
                      aria-hidden="true"
                      className="ml-auto h-4 w-4"
                    />
                  )}
                </li>
              ))}
              {results.length === 0 && (
                <li className="px-4 py-6 text-gray-600 dark:text-gray-300">
                  No page matches that.
                </li>
              )}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
