import type { Metadata } from "next";

import Link from "next/link";
import { redirect } from "next/navigation";

import { PageIntro } from "@/components/site/PageIntro";
import { supabaseAdmin } from "@/lib/supabase";
import { isValidUnsubscribe } from "@/lib/unsubscribe";

export const metadata: Metadata = {
  title: "Email preferences",
  robots: { index: false, follow: false },
};

type Params = { c?: string; t?: string; done?: string };

async function stopEmails(data: FormData) {
  "use server";
  const customerId = String(data.get("c") ?? "");
  const token = String(data.get("t") ?? "");

  if (!isValidUnsubscribe(customerId, token)) redirect("/unsubscribe");

  const { error } = await supabaseAdmin
    .from("customers")
    .update({ marketing_emails: false })
    .eq("id", customerId);

  if (error) throw new Error("Could not save the email preference");
  redirect("/unsubscribe?done=1");
}

/** The choice is a button, so link scanners cannot make it for the client. */
export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const { c = "", t = "", done } = await searchParams;

  return (
    <PageIntro title="Email preferences">
      {done ? (
        <p className="egp-lead m-0">
          Done. You will no longer get emails inviting you to book again.
        </p>
      ) : c && isValidUnsubscribe(c, t) ? (
        <form action={stopEmails}>
          <p className="egp-lead m-0">
            Stop emails that invite you to book again? You will still get
            reminders of appointments you have booked.
          </p>
          <input name="c" type="hidden" value={c} />
          <input name="t" type="hidden" value={t} />
          <button className="egp-btn egp-btn-green mt-7" type="submit">
            Stop these emails
          </button>
        </form>
      ) : (
        <p className="egp-lead m-0">
          This link is not valid. Please{" "}
          <Link className="underline" href="/find-us">
            contact us
          </Link>{" "}
          and we will do it for you.
        </p>
      )}
    </PageIntro>
  );
}
