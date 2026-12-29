"use client";

import { useEffect, useRef, useState } from "react";
import { ImageUp, RotateCcw } from "lucide-react";

import { useToast } from "@/components/Toast";
import { editedSinceRedesign } from "@/lib/cms-freshness";
import { defaultHero, heroPositions } from "@/lib/hero-defaults";
import { processImageFile } from "@/lib/image-utils";

const field =
  "w-full rounded-3xl border border-gray-300 bg-white px-5 py-4 text-base text-ink outline-none transition-shadow focus:border-egp-green focus:ring-2 focus:ring-egp-green/25 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-sand dark:focus:ring-sand/25";
const positionNames: Record<string, string> = {
  "object-top": "Top",
  "object-center": "Middle",
  "object-bottom": "Bottom",
};

interface HeroForm {
  headline: string;
  text: string;
  photos: HeroPhoto[];
}

interface HeroPhoto {
  /** null = the photograph that comes with the site. */
  image: string | null;
  position: string;
  /** Chosen on this device, not uploaded yet. */
  file?: File;
  preview?: string;
}

/** Headline, text and the three photos of the home page, next to how they will look. */
export function AdminHeroManager() {
  const { showSuccess, showError } = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  // Columns of the previous design stay untouched when saving.
  const [row, setRow] = useState<Record<string, unknown>>({});
  const [form, setForm] = useState<HeroForm | null>(null);
  const [slot, setSlot] = useState(0);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/hero-section", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Request failed");

        return response.json();
      })
      .then(({ heroSection }) => {
        const current = editedSinceRedesign(heroSection) ? heroSection : null;

        setRow(heroSection ?? {});
        setForm({
          headline: current?.main_headline || defaultHero.headline,
          text: current?.sub_headline || defaultHero.text,
          photos: [1, 2, 3].map((number) => ({
            image: current?.[`image_${number}_url`] || null,
            position: current?.[`image_${number}_position`] || "object-center",
          })),
        });
      })
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <p className="m-0 rounded-4xl bg-white p-10 text-center dark:bg-gray-800">
        The home page texts could not be loaded. Refresh the page to try again.
      </p>
    );
  }
  if (!form) {
    return (
      <div
        aria-label="Loading"
        className="h-[560px] animate-pulse rounded-4xl bg-white dark:bg-gray-800"
        role="status"
      />
    );
  }

  const change = (part: Partial<HeroForm>) =>
    setForm((current) => current && { ...current, ...part });
  const photo = form.photos[slot];
  const original = defaultHero.slides[slot];
  const ownPhoto = Boolean(photo.preview || photo.image);
  const changePhoto = (next: HeroPhoto) => {
    if (photo.preview && photo.preview !== next.preview) {
      URL.revokeObjectURL(photo.preview);
    }
    setForm(
      (current) =>
        current && {
          ...current,
          photos: current.photos.map((item, index) =>
            index === slot ? next : item,
          ),
        },
    );
  };

  const choose = async (chosen: File | undefined) => {
    if (!chosen) return;
    try {
      const { file: ready } = await processImageFile(
        chosen,
        20,
        true,
        2000,
        2000,
      );

      changePhoto({
        ...photo,
        file: ready,
        preview: URL.createObjectURL(ready),
      });
    } catch (error) {
      showError(
        "Photo not added",
        error instanceof Error ? error.message : "Please try another photo.",
      );
    }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const photos: HeroPhoto[] = [];

      for (let index = 0; index < form.photos.length; index++) {
        const item = form.photos[index];
        let image = item.image;

        if (item.file) {
          const data = new FormData();

          data.append("file", item.file);
          data.append("imageIndex", String(index + 1));
          const upload = await fetch("/api/hero-section/upload", {
            method: "POST",
            body: data,
          });
          const result = await upload.json();

          if (!upload.ok) throw new Error(result.error);
          image = result.url;
        }
        photos.push({ image, position: item.position });
      }
      const response = await fetch("/api/hero-section", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...row,
          main_headline: form.headline.trim(),
          sub_headline: form.text.trim(),
          ...Object.fromEntries(
            photos.flatMap((item, index) => [
              [`image_${index + 1}_url`, item.image],
              [`image_${index + 1}_position`, item.position],
            ]),
          ),
        }),
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error);
      setRow(result.heroSection);
      form.photos.forEach((item) => {
        if (item.preview) URL.revokeObjectURL(item.preview);
      });
      change({ photos });
      showSuccess("Saved", "The home page shows the new version.");
    } catch (error) {
      showError(
        "Not saved",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"
      onSubmit={save}
    >
      <section className="space-y-6 rounded-4xl bg-white p-[clamp(20px,2.4vw,36px)] dark:bg-gray-800">
        <label className="block">
          <span className="mb-2 block font-medium">Headline</span>
          <textarea
            required
            className={`${field} min-h-[110px] text-xl`}
            maxLength={160}
            value={form.headline}
            onChange={(event) => change({ headline: event.target.value })}
          />
        </label>
        <label className="block">
          <span className="mb-2 block font-medium">Text</span>
          <textarea
            required
            className={`${field} min-h-[120px]`}
            maxLength={400}
            value={form.text}
            onChange={(event) => change({ text: event.target.value })}
          />
        </label>
        <div>
          <p className="m-0 mb-2 font-medium">Photos</p>
          <div className="mb-4 grid grid-cols-3 gap-2">
            {form.photos.map((item, index) => (
              <button
                key={defaultHero.slides[index].image}
                aria-label={`Photo ${index + 1}`}
                aria-pressed={index === slot}
                className={`overflow-hidden rounded-3xl ring-offset-2 transition-shadow dark:ring-offset-gray-800 ${index === slot ? "ring-2 ring-egp-green dark:ring-sand" : "opacity-75 hover:opacity-100"}`}
                type="button"
                onClick={() => setSlot(index)}
              >
                <img
                  alt=""
                  className="aspect-[4/3] w-full object-cover"
                  src={
                    item.preview ??
                    item.image ??
                    defaultHero.slides[index].image
                  }
                />
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="flex min-h-[48px] items-center gap-2 rounded-full bg-egp-beige px-5 text-ink transition-colors hover:bg-sand"
              type="button"
              onClick={() => fileInput.current?.click()}
            >
              <ImageUp aria-hidden="true" className="h-5 w-5" />
              Choose a photo
            </button>
            {ownPhoto && (
              <button
                className="flex min-h-[48px] items-center gap-2 rounded-full px-5 transition-colors hover:bg-paper dark:hover:bg-gray-700"
                type="button"
                onClick={() =>
                  changePhoto({ image: null, position: photo.position })
                }
              >
                <RotateCcw aria-hidden="true" className="h-[18px] w-[18px]" />
                Use the original photo
              </button>
            )}
          </div>
          <input
            ref={fileInput}
            accept="image/*,.heic,.heif"
            aria-label="Photo"
            className="sr-only"
            tabIndex={-1}
            type="file"
            onChange={(event) => {
              void choose(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>
        {ownPhoto && (
          <div>
            <p className="m-0 mb-2 font-medium" id="photo-position">
              Part of the photo to keep in view
            </p>
            <div
              aria-labelledby="photo-position"
              className="flex w-fit rounded-full bg-paper p-1 dark:bg-gray-900"
              role="group"
            >
              {Object.keys(heroPositions).map((position) => (
                <button
                  key={position}
                  aria-pressed={photo.position === position}
                  className={`min-h-[44px] rounded-full px-5 transition-colors ${photo.position === position ? "bg-egp-green text-white dark:bg-sand dark:text-ink" : ""}`}
                  type="button"
                  onClick={() => changePhoto({ ...photo, position })}
                >
                  {positionNames[position]}
                </button>
              ))}
            </div>
          </div>
        )}
        <button
          className="min-h-[52px] rounded-full bg-ink px-9 font-medium text-white transition-colors hover:bg-egp-green disabled:opacity-60 dark:bg-sand dark:text-ink"
          disabled={saving}
          type="submit"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </section>

      <section
        aria-label="Preview"
        className="grid min-h-[460px] gap-4 rounded-4xl bg-egp-beige p-3 text-ink sm:grid-cols-[1fr_1.1fr] xl:sticky xl:top-24 xl:self-start"
      >
        <div className="flex flex-col justify-center p-[clamp(14px,2vw,32px)]">
          <p className="m-0 text-[clamp(26px,2.5vw,42px)] font-light leading-[1.04] tracking-[-0.04em]">
            {form.headline}
          </p>
          <p className="m-0 mt-5 leading-relaxed">{form.text}</p>
        </div>
        <img
          alt="Preview of the home page"
          className="h-full max-h-[620px] min-h-[300px] w-full rounded-[28px] rounded-bl-[110px] object-cover"
          src={photo.preview ?? photo.image ?? original.image}
          style={{
            objectPosition: ownPhoto
              ? heroPositions[photo.position]
              : original.position,
          }}
        />
      </section>
    </form>
  );
}
