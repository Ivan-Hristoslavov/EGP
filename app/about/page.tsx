import type { Metadata } from "next";
import type { ReactNode } from "react";

import Image from "next/image";

import { ConsultationPanel } from "@/components/site/ConsultationPanel";
import { siteConfig } from "@/config/site";
import copy from "@/content/about.json";
import { editedSinceRedesign } from "@/lib/cms-freshness";
import {
  aboutContentLooksLikeHtml,
  sanitizeAboutBodyHtml,
} from "@/lib/sanitize-about-html";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface AboutSection {
  id: string;
  heading?: string | null;
  content?: string | null;
  image_url?: string | null;
  bullet_points?: string[] | null;
}

const defaults: AboutSection[] = copy.sections.map((section) => ({
  id: section.heading,
  heading: section.heading,
  content: section.text.join("\n\n"),
}));

/** Sections edited in the admin panel since the redesign, or the built-in copy. */
async function getSections(): Promise<AboutSection[]> {
  try {
    const { data, error } = await createClient()
      .from("about_content")
      .select("*")
      .eq("is_active", true)
      .order("order", { ascending: true });

    if (error) throw error;
    const edited = (data ?? []).filter(editedSinceRedesign);

    return edited.length > 0 ? edited : defaults;
  } catch (error) {
    console.error("Error fetching about content:", error);

    return defaults;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const text = ((await getSections())[0]?.content ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    title: `About Us | ${siteConfig.name}`,
    description: text.length > 160 ? `${text.slice(0, 159).trim()}…` : text,
    alternates: { canonical: `${siteConfig.url}/about` },
  };
}

function Body({ section }: { section: AboutSection }) {
  const content = section.content?.trim() ?? "";

  return (
    <>
      {aboutContentLooksLikeHtml(content) ? (
        <div
          dangerouslySetInnerHTML={{ __html: sanitizeAboutBodyHtml(content) }}
          className="egp-lead [&_a]:underline [&_li]:mb-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-5 [&_ul]:list-disc [&_ul]:pl-6"
        />
      ) : (
        content
          .split(/\n\n+/)
          .filter(Boolean)
          .map((text) => (
            <p key={text} className="egp-lead m-0 mb-5 last:mb-0">
              {text}
            </p>
          ))
      )}
      {section.bullet_points && section.bullet_points.length > 0 && (
        <ul className="m-0 mt-6 flex list-none flex-col gap-2 p-0">
          {section.bullet_points.map((point) => (
            <li key={point} className="rounded-3xl bg-white px-6 py-4 text-ink">
              {point}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const Photo = ({
  src,
  alt,
  className,
  children,
}: {
  src: string;
  alt: string;
  className: string;
  children?: ReactNode;
}) => (
  <div className={className} data-reveal="wipe">
    <Image
      fill
      alt={alt}
      className="egp-drift object-cover"
      quality={90}
      sizes="(min-width: 1024px) 50vw, 100vw"
      src={src}
      unoptimized={src.startsWith("http")}
    />
    {children}
  </div>
);

interface Person {
  name: string;
  role: string;
  photo: string;
  bio: string[];
}

const people: Person[] = copy.sisters.people;

const Biography = ({ person }: { person: Person }) => (
  <div>
    <h3 className="m-0 text-[clamp(20px,1.8vw,24px)] font-light tracking-[-0.03em]">
      {person.name}
    </h3>
    {person.role && (
      <p className="m-0 mt-3 text-base text-muted">{person.role}</p>
    )}
    {person.bio.map((text) => (
      <p key={text} className="egp-body m-0 mt-5 max-w-[40em]">
        {text}
      </p>
    ))}
  </div>
);

export default async function AboutPage() {
  const pending = people.find((person) => person.bio.length === 0);
  const written = people.find((person) => person.bio.length > 0) ?? people[0];
  const [story, ...rest] = await getSections();
  // One long text stands beside a photograph; the short ones pair up as panels.
  const longest = rest.reduce<AboutSection | undefined>(
    (best, item) =>
      (item.content?.length ?? 0) > (best?.content?.length ?? 0) ? item : best,
    undefined,
  );
  const split = longest ? rest.indexOf(longest) : 0;
  const before = rest.slice(0, split);
  const after = rest.slice(split + 1);
  const tones = [
    "egp-dark bg-egp-green text-white",
    "bg-egp-beige",
    "bg-egp-beige-lighter",
  ];

  return (
    <>
      <section className="egp-panel bg-egp-beige">
        <div className="mx-auto grid max-w-[1440px] gap-[clamp(19px,2.56vw,46px)] p-[clamp(10px,1.2vw,18px)] lg:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col justify-center pr-4 pl-[max(clamp(8px,1.76vw,14px),calc(47.7vw-590px))] pb-[clamp(16px,2.56vw,41px)] pt-[clamp(24px,3.84vw,59px)]">
            <h1 className="egp-h1 egp-rise m-0">{story?.heading}</h1>
            <div className="egp-rise mt-4 max-w-[34em] text-[clamp(17px,1.4vw,20px)] font-light [&_.egp-lead]:text-[length:inherit] [&_.egp-lead]:leading-[1.42]">
              {story && <Body section={story} />}
            </div>
          </div>
          <Photo
            alt={
              story?.image_url
                ? (story.heading ?? "")
                : "Eli and Galina outside in London"
            }
            className="egp-contour min-h-[clamp(299px,36vw,500px)]"
            src={story?.image_url || "/images/site/sisters.jpg"}
          />
        </div>
      </section>

      {before.map((section) => (
        <section key={section.id} className="egp-section">
          <div className="egp-wrap grid gap-x-12 gap-y-5 lg:grid-cols-[1fr_2fr]">
            <h2 className="egp-h2 m-0" data-reveal="up">
              {section.heading}
            </h2>
            <div
              className="lg:columns-2 lg:gap-x-12"
              data-reveal="up"
              data-reveal-delay="1"
            >
              <Body section={section} />
            </div>
          </div>
        </section>
      ))}

      {longest && (
        <section className="egp-panel bg-egp-beige-lighter">
          <div className="egp-wrap grid gap-x-[clamp(22px,3.84vw,64px)] gap-y-6 md:gap-y-7 py-[clamp(30px,4.48vw,70px)] lg:grid-cols-[1fr_1.15fr]">
            <div className="flex flex-col">
              <h2 className="egp-h2 m-0" data-reveal="up">
                {longest.heading}
              </h2>
              <Photo
                alt={longest.image_url ? "" : "Treatment room at the clinic"}
                className="egp-contour-end mt-6 md:mt-7 aspect-[4/3] lg:aspect-auto lg:flex-1"
                src={longest.image_url || "/images/site/room.jpg"}
              />
            </div>
            <div>
              <Body section={longest} />
            </div>
          </div>
        </section>
      )}

      {after.length > 0 && (
        <div className="mx-auto grid max-w-[1240px] gap-3 px-[clamp(8px,2.96vw,30px)] py-[clamp(38px,4.48vw,70px)] md:grid-cols-2">
          {after.map((section, index) => {
            const wide = after.length % 2 === 1 && index === after.length - 1;

            return (
              <section
                key={section.id}
                className={`rounded-4xl p-[clamp(21px,2.56vw,41px)] ${tones[index % tones.length]} ${wide ? "grid gap-x-12 gap-y-6 md:col-span-2 lg:grid-cols-[1fr_2fr]" : ""}`}
                data-reveal="up"
              >
                <h2 className={`egp-h3 m-0 ${wide ? "" : "mb-5"}`}>
                  {section.heading}
                </h2>
                <div className={wide ? "lg:columns-2 lg:gap-x-12" : undefined}>
                  <Body section={section} />
                </div>
              </section>
            );
          })}
        </div>
      )}

      <section className="egp-wrap pb-[clamp(44px,5.12vw,77px)]">
        <h2
          className="egp-h2 m-0 mb-[clamp(19px,2.56vw,41px)]"
          data-reveal="up"
        >
          {copy.sisters.heading}
        </h2>
        {pending ? (
          // Until the second biography arrives, both portraits stand beside the first.
          <div className="grid gap-x-[clamp(19px,3.84vw,64px)] gap-y-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-[1fr_1fr]">
            <Photo
              alt={written.name}
              className="egp-contour aspect-[5/4] md:aspect-auto [&_img]:object-[50%_22%]"
              src={written.photo}
            />
            <div className="md:col-start-2 md:row-span-2 md:row-start-1">
              <Biography person={written} />
            </div>
            <div className="flex flex-col max-md:mt-4">
              <Photo
                alt={pending.name}
                className="egp-contour-end aspect-[5/4] md:aspect-auto md:min-h-0 md:flex-1 [&_img]:object-[50%_22%]"
                src={pending.photo}
              />
              <div className="mt-4">
                <Biography person={pending} />
              </div>
            </div>
          </div>
        ) : (
          people.map((person, index) => (
            <article
              key={person.name}
              className="mb-[clamp(27px,3.84vw,58px)] grid items-start gap-x-[clamp(19px,3.84vw,64px)] gap-y-5 md:gap-y-6 last:mb-0 md:grid-cols-[minmax(0,420px)_1fr]"
            >
              <Photo
                alt={person.name}
                className={`${index % 2 ? "egp-contour-end" : "egp-contour"} aspect-[4/5]`}
                src={person.photo}
              />
              <Biography person={person} />
            </article>
          ))
        )}
      </section>

      <ConsultationPanel
        text="Visit us at 809 Wandsworth Road, London. Book a complimentary discovery consultation and digital skin analysis."
        title="Come and meet us"
      />
    </>
  );
}
