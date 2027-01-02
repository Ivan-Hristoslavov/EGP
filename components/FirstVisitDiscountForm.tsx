"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

import { siteConfig } from "@/config/site";
import {
  COOKIE_CONSENT_KEY,
  COOKIE_NAMES,
  getCookie,
  setCookie,
} from "@/lib/cookies";

/**
 * First-visit offer. A card in the corner rather than a blocking dialog: it
 * waits until someone has started reading the home page and cookies are settled.
 */
export function FirstVisitDiscountForm() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (pathname !== "/" || getCookie(COOKIE_NAMES.DISCOUNT_SHOWN)) return;
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 1.5) return;
      try {
        if (!localStorage.getItem(COOKIE_CONSENT_KEY)) return;
      } catch {
        return;
      }
      setOpen(true);
      window.removeEventListener("scroll", onScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const close = () => {
    setOpen(false);
    setCookie(COOKIE_NAMES.DISCOUNT_SHOWN, "true", 365);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: String(form.get("firstName") ?? "").trim() || null,
          email: String(form.get("email") ?? "").trim(),
          mobile: null,
        }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Please try again.");
      setCode(data.discountCode);
      setCookie(COOKIE_NAMES.DISCOUNT_SHOWN, "true", 365);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Something went wrong.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (!open || pathname !== "/") return null;

  return (
    <aside
      aria-label="First visit offer"
      className="egp-site egp-rise fixed inset-x-4 bottom-24 z-[45] rounded-3xl bg-egp-beige p-6 text-ink shadow-xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[400px] sm:p-8"
    >
      <button
        aria-label="Close offer"
        className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center"
        type="button"
        onClick={close}
      >
        <X className="h-5 w-5" strokeWidth={1.5} />
      </button>
      {code ? (
        <div aria-live="polite">
          <h2 className="m-0 pr-10 text-[26px] font-light tracking-[-0.03em]">
            Your code
          </h2>
          <p className="mb-5 mt-4 select-all text-2xl font-medium tracking-wide">
            {code}
          </p>
          <button
            className="egp-btn w-full"
            type="button"
            onClick={async () => {
              await navigator.clipboard?.writeText(code).catch(() => undefined);
              setCopied(true);
            }}
          >
            {copied ? "Copied" : "Copy code"}
          </button>
          <p className="mb-0 mt-4 text-sm text-muted">
            We’ve emailed it to you too. Valid for 30 days.
          </p>
        </div>
      ) : (
        <form onSubmit={submit}>
          <h2 className="m-0 pr-10 text-[26px] font-light leading-tight tracking-[-0.03em]">
            {siteConfig.newsletter.welcomeDiscountPercent || 10}% off your first
            visit
          </h2>
          <p className="mb-5 mt-2.5 text-[15px] leading-relaxed text-muted">
            Leave your email and we’ll send you a code, valid for{" "}
            {siteConfig.newsletter.discountValidDays} days. You’ll also receive
            occasional offers and clinic news, and you can unsubscribe at any
            time.
          </p>
          <label className="sr-only" htmlFor="offer-name">
            First name
          </label>
          <input
            autoComplete="given-name"
            className="egp-field mb-2"
            id="offer-name"
            name="firstName"
            placeholder="First name"
          />
          <label className="sr-only" htmlFor="offer-email">
            Email
          </label>
          <input
            required
            autoComplete="email"
            className="egp-field mb-3"
            id="offer-email"
            name="email"
            placeholder="Email"
            type="email"
          />
          {error && (
            <p className="mb-3 mt-0 text-sm text-red-800" role="alert">
              {error}
            </p>
          )}
          <button className="egp-btn w-full" disabled={busy} type="submit">
            {busy ? "Sending…" : "Send my code"}
          </button>
        </form>
      )}
    </aside>
  );
}
