import { permanentRedirect } from "next/navigation";

import { FREE_CONSULTATION_HREF } from "@/lib/treatments";

export default function BookConsultationPage() {
  permanentRedirect(FREE_CONSULTATION_HREF);
}
