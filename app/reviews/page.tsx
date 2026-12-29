import type { Metadata } from "next";

import { PageIntro } from "@/components/site/PageIntro";
import { ReviewForm } from "@/components/site/ReviewForm";
import { siteConfig } from "@/config/site";
import { getPublicReviews } from "@/lib/home-data";
import { canonicalUrl } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Reviews",
  alternates: { canonical: canonicalUrl("/reviews") },
};

export default async function ReviewsPage() {
  const reviews = await getPublicReviews(60);

  return (
    <>
      <PageIntro title="Reviews" />
      <div className="egp-wrap grid items-start gap-[clamp(19px,2.56vw,41px)] py-[clamp(27px,3.2vw,51px)] lg:grid-cols-[1.15fr_1fr]">
        {reviews.length > 0 ? (
          <ul className="m-0 grid list-none gap-3 p-0">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="rounded-4xl bg-paper p-[clamp(19px,2.22vw,33px)]"
              >
                <blockquote className="m-0 text-[clamp(16px,1.25vw,18px)] font-light leading-[1.55]">
                  {review.comment}
                </blockquote>
                <p className="m-0 mt-5 text-muted">{review.customer_name}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="egp-lead m-0 lg:pt-6">No reviews yet.</p>
        )}
        <div className="rounded-4xl bg-egp-beige p-[clamp(8px,1vw,14px)] lg:sticky lg:top-28">
          <ReviewForm />
        </div>
      </div>
    </>
  );
}
