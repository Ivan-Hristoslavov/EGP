import { Suspense } from "react";

import { BookingFlow } from "@/components/site/booking/BookingFlow";

export default function BookPage() {
  return (
    <Suspense>
      <BookingFlow />
    </Suspense>
  );
}
