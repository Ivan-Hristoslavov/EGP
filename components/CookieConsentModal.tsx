"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Fold } from "@/components/site/Fold";
import { COOKIE_CONSENT_KEY } from "@/lib/cookies";

type Optional = "analytics" | "marketing";

const options: Array<{ key: Optional; name: string; text: string }> = [
  {
    key: "analytics",
    name: "Analytics",
    text: "Tells us which pages are useful, without identifying you.",
  },
  {
    key: "marketing",
    name: "Marketing",
    text: "Lets us measure our own advertising.",
  },
];

function applyConsent(choice: Record<Optional, boolean>) {
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void })
    .gtag;
  const state = (granted: boolean) => (granted ? "granted" : "denied");

  gtag?.("consent", "update", {
    analytics_storage: state(choice.analytics),
    ad_storage: state(choice.marketing),
    ad_user_data: state(choice.marketing),
    ad_personalization: state(choice.marketing),
  });
}

export default function CookieConsentModal() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [customise, setCustomise] = useState(false);
  const [choice, setChoice] = useState<Record<Optional, boolean>>({
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_KEY);

      if (saved) {
        applyConsent(JSON.parse(saved));

        return;
      }
    } catch {
      // Unreadable storage: ask again.
    }
    const timer = setTimeout(() => setOpen(true), 1000);

    return () => clearTimeout(timer);
  }, []);

  const save = (next: Record<Optional, boolean>) => {
    try {
      localStorage.setItem(
        COOKIE_CONSENT_KEY,
        JSON.stringify({
          necessary: true,
          ...next,
          timestamp: new Date().toISOString(),
        }),
      );
    } catch {
      // Private mode: the choice lasts for this page only.
    }
    applyConsent(next);
    setOpen(false);
  };

  if (!open || pathname?.startsWith("/admin")) return null;

  const small = "min-h-[46px] px-5 py-3 text-[15px]";

  return (
    <section
      aria-label="Cookies"
      className="egp-site egp-rise safe-area-bottom fixed inset-x-3 bottom-3 z-[60] max-h-[85dvh] overflow-y-auto rounded-3xl bg-white text-ink shadow-2xl sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-[460px]"
    >
      <div className="p-5 sm:p-7">
        <h2 className="m-0 text-xl font-medium tracking-[-0.01em]">Cookies</h2>
        <p className="mb-0 mt-2.5 text-[15px] leading-relaxed text-muted">
          We use the cookies this site needs to work. With your permission we
          also use optional ones.{" "}
          <Link className="text-ink underline underline-offset-4" href="/privacy">
            Privacy policy
          </Link>
        </p>
        <Fold open={customise}>
          <div className="pt-5">
            {options.map((option) => (
              <label
                key={option.key}
                className="flex cursor-pointer items-start gap-4 border-t border-line py-4"
              >
                <input
                  checked={choice[option.key]}
                  className="mt-1 h-5 w-5 shrink-0 accent-egp-green"
                  type="checkbox"
                  onChange={(event) =>
                    setChoice({ ...choice, [option.key]: event.target.checked })
                  }
                />
                <span className="text-[15px] leading-relaxed">
                  <span className="block font-medium">{option.name}</span>
                  <span className="text-soft">{option.text}</span>
                </span>
              </label>
            ))}
          </div>
        </Fold>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            className={`egp-btn flex-1 ${small}`}
            type="button"
            onClick={() => save({ analytics: true, marketing: true })}
          >
            Accept all
          </button>
          <button
            className={`egp-btn-outline flex-1 ${small}`}
            type="button"
            onClick={() => save({ analytics: false, marketing: false })}
          >
            Reject
          </button>
          <button
            className="min-h-[44px] basis-full text-[15px] font-medium underline underline-offset-4"
            type="button"
            onClick={() => (customise ? save(choice) : setCustomise(true))}
          >
            {customise ? "Save my choices" : "Choose for myself"}
          </button>
        </div>
      </div>
    </section>
  );
}
