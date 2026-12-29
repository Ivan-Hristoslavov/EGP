"use client";

import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";

import { StatusPill } from "@/components/admin/status-pill";

type Booking = {
  id: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  service: string;
  date: string;
  time: string;
  status: string;
  payment_status: string;
  amount: number;
  notes: string | null;
};

const contact =
  "flex min-h-[44px] items-center rounded-full bg-paper px-4 text-[15px] transition-colors hover:bg-egp-beige dark:bg-gray-700 dark:hover:bg-gray-600";

export function DashboardBookingDetailModal({
  booking,
  onClose,
  onGoBookings,
}: {
  booking: Booking | null;
  onClose: () => void;
  onGoBookings: () => void;
}) {
  return (
    <Modal isOpen={Boolean(booking)} size="md" onClose={onClose}>
      <ModalContent>
        {booking && (
          <>
            <ModalHeader className="pb-1 pr-12 text-2xl font-light leading-tight tracking-[-0.025em]">
              {booking.customer_name}
            </ModalHeader>
            <ModalBody className="gap-3">
              <div className="rounded-3xl bg-egp-beige-lighter p-4 dark:bg-gray-700">
                <p className="m-0 text-lg font-medium leading-snug">
                  {booking.service}
                </p>
                <p className="m-0 mt-1">
                  {new Date(`${booking.date}T12:00:00`).toLocaleDateString(
                    "en-GB",
                    { weekday: "long", day: "numeric", month: "long" },
                  )}
                  , {booking.time.slice(0, 5)}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusPill status={booking.status} />
                  <span className="ml-auto">
                    <strong className="font-medium">£{booking.amount}</strong>,{" "}
                    {booking.payment_status}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {booking.customer_phone && (
                  <a
                    className={contact}
                    href={`tel:${booking.customer_phone.replace(/\s+/g, "")}`}
                  >
                    {booking.customer_phone}
                  </a>
                )}
                {booking.customer_email && (
                  <a
                    className={`${contact} min-w-0 break-all`}
                    href={`mailto:${booking.customer_email}`}
                  >
                    {booking.customer_email}
                  </a>
                )}
              </div>
              {booking.notes && (
                <p className="m-0 whitespace-pre-line px-1">{booking.notes}</p>
              )}
            </ModalBody>
            <ModalFooter>
              <Button radius="full" variant="light" onPress={onClose}>
                Close
              </Button>
              <Button
                color="primary"
                radius="full"
                onPress={() => {
                  onClose();
                  onGoBookings();
                }}
              >
                Go to bookings
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
