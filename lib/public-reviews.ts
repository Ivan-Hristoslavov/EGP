/** Columns a visitor may see. The reviewer's email is never one of them. */
export const PUBLIC_REVIEW_COLUMNS =
  "id, customer_name, rating, title, comment, is_approved, is_featured, created_at, updated_at";

/**
 * The first version of the site was filled with sample reviews
 * (`20250119_insert_dummy_reviews.sql`, all on @email.com addresses), and the
 * form attracts link spam. Neither may be shown as a client's words.
 */
export function isGenuineReview(review: {
  customer_email?: string | null;
  comment?: string | null;
}): boolean {
  const email = (review.customer_email ?? "").trim().toLowerCase();
  const comment = review.comment ?? "";

  return !email.endsWith("@email.com") && !/https?:\/\/|www\.|\.com\b/i.test(comment);
}
