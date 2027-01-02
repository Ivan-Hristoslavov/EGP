"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/** Google Maps sets its own cookies, so it loads only when asked for. */
export function ClinicMap({
  address,
  compact = false,
}: {
  address: string;
  compact?: boolean;
}) {
  const [shown, setShown] = useState(false);
  const query = encodeURIComponent(`EGP Aesthetics, ${address}`);

  return (
    <div
      className={`relative h-full overflow-hidden rounded-4xl bg-mist ${compact ? "min-h-[240px]" : "min-h-[clamp(258px,35.2vw,512px)]"}`}
    >
      {shown ? (
        <iframe
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://www.google.com/maps?q=${query}&z=15&output=embed`}
          title={`Map showing ${address}`}
        />
      ) : (
        <>
          {/* A quiet street pattern; the real map replaces it. */}
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full text-white"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            stroke="currentColor"
            viewBox="0 0 800 600"
          >
            <path d="M-20 430C180 390 420 330 820 120" strokeWidth="26" />
            <path
              d="M120-20C170 200 260 420 330 620M520-20C500 160 560 400 660 620M-20 170C200 190 420 120 560-20M-20 560C240 520 560 520 820 420M300 320 420 620M640 210 820 300"
              strokeWidth="9"
            />
            <path
              d="M40 60 260 20M60 300 250 260M400 90 520 260M700 340 620 560M440 420 640 380M180 480 220 620M720 60 800 200"
              strokeWidth="4"
            />
          </svg>
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-center ${compact ? "gap-4" : "gap-6"}`}
          >
            <span
              className={`egp-rise flex items-center justify-center rounded-full bg-egp-green text-white ${compact ? "h-14 w-14" : "h-20 w-20"}`}
            >
              <MapPin
                aria-hidden="true"
                className={compact ? "h-6 w-6" : "h-8 w-8"}
                strokeWidth={1.25}
              />
            </span>
            <button
              className={compact ? "egp-btn-outline bg-white" : "egp-btn"}
              type="button"
              onClick={() => setShown(true)}
            >
              Show the map
            </button>
            <p className="m-0 rounded-full bg-white px-4 py-1.5 text-sm">
              Opens Google Maps, which uses cookies
            </p>
          </div>
        </>
      )}
    </div>
  );
}
