"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { CheckCircle, AlertCircle } from "lucide-react";

function PaymentError({ message }: { message: string }) {
  return (
    <p
      className="m-0 flex items-start gap-3 rounded-3xl bg-danger-50 px-5 py-4 text-danger-700"
      role="alert"
    >
      <AlertCircle
        aria-hidden="true"
        className="mt-0.5 h-5 w-5 shrink-0"
        strokeWidth={1.5}
      />
      <span className="min-w-0 break-words">{message}</span>
    </p>
  );
}

// Initialize Stripe
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
);

export type DepositMetadata = {
  isDeposit: true;
  totalAmount: number;
  depositAmount: number;
  remainingAmount: number;
};

interface StripePaymentFormProps {
  amount: number;
  /** Amount to charge now (deposit or full). Defaults to amount. */
  amountToCharge?: number;
  /** When paying deposit only, pass so backend can persist booking totals. */
  depositMetadata?: DepositMetadata;
  services: Array<{
    name: string;
    price: number;
    quantity: number;
    duration: number;
  }>;
  selectedDate: string;
  selectedTime: string;
  teamMemberId?: string;
  teamMemberName?: string;
  teamMemberRole?: string;
  teamMemberPhone?: string;
  teamMemberEmail?: string;
  serviceDurationMinutes?: number;
  customerData?: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  onPaymentSuccess: (bookingId: string) => void;
  onPaymentError: (error: string) => void;
  /** The chosen time was just taken: send the client back to pick another one. */
  onSlotTaken?: () => void;
  /** Called when payment is initializing or processing (for loading overlay) */
  onProcessingChange?: (processing: boolean) => void;
}

type PaymentFormProps = Pick<
  StripePaymentFormProps,
  | "amount"
  | "amountToCharge"
  | "onPaymentSuccess"
  | "onPaymentError"
  | "onProcessingChange"
>;

function FreeBookingConfirmation({
  services,
  customerData,
  selectedDate,
  selectedTime,
  teamMemberId,
  serviceDurationMinutes,
  onPaymentSuccess,
  onPaymentError,
  onSlotTaken,
  onProcessingChange,
}: {
  services: StripePaymentFormProps["services"];
  customerData?: StripePaymentFormProps["customerData"];
  selectedDate: string;
  selectedTime: string;
  teamMemberId?: string;
  serviceDurationMinutes?: number | null;
  onPaymentSuccess: (bookingId: string) => void;
  onPaymentError: (error: string) => void;
  /** The chosen time was just taken: send the client back to pick another one. */
  onSlotTaken?: () => void;
  onProcessingChange?: (processing: boolean) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleConfirm = async () => {
    setIsLoading(true);
    setErrorMessage("");
    onProcessingChange?.(true);

    try {
      const servicesSummary = services
        .map((s) => `${s.name}${s.quantity > 1 ? ` (x${s.quantity})` : ""}`)
        .join(", ");
      const customerName =
        customerData && (customerData.firstName || customerData.lastName)
          ? `${customerData.firstName} ${customerData.lastName}`.trim()
          : "Guest Customer";

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerData?.email || null,
          customer_phone: customerData?.phone || null,
          service: servicesSummary,
          date: selectedDate,
          time: selectedTime,
          amount: 0,
          total_amount: 0,
          amount_paid: 0,
          remaining_amount: 0,
          payment_type: "full",
          payment_method: "free",
          status: "confirmed",
          payment_status: "paid",
          team_member_id: teamMemberId || null,
          service_duration_minutes: serviceDurationMinutes || null,
          notes: "Free consultation booking – no payment required",
        }),
      });

      const data = await response.json();

      if (data?.code === "SLOT_TAKEN" && onSlotTaken) {
        onSlotTaken();

        return;
      }

      if (!response.ok || !data?.success || !data?.booking?.id) {
        throw new Error(data?.error || "Failed to create free booking");
      }

      onPaymentSuccess(data.booking.id);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to create free booking";

      setErrorMessage(message);
      onPaymentError(message);
    } finally {
      setIsLoading(false);
      onProcessingChange?.(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <p className="m-0 rounded-3xl bg-paper px-6 py-5 leading-relaxed">
        There is nothing to pay. We’ll email the details to{" "}
        <strong className="font-medium">{customerData?.email}</strong>.
      </p>

      {errorMessage && <PaymentError message={errorMessage} />}

      <div>
        <button
          className="egp-btn w-full sm:w-auto"
          disabled={isLoading}
          type="button"
          onClick={handleConfirm}
        >
          {isLoading ? "Confirming…" : "Confirm booking"}
        </button>
      </div>
    </div>
  );
}

function PaymentForm({
  amount,
  amountToCharge,
  onPaymentSuccess,
  onPaymentError,
  onProcessingChange,
}: PaymentFormProps) {
  const chargeAmount = amountToCharge ?? amount;
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    "idle" | "processing" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);
    setPaymentStatus("processing");
    setErrorMessage("");
    onProcessingChange?.(true);

    try {
      // Payment intent is already created, just confirm the payment
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/book/success`,
        },
        redirect: "if_required",
      });

      if (error) {
        setPaymentStatus("error");
        setErrorMessage(error.message || "Payment failed");
        onPaymentError(error.message || "Payment failed");
      } else if (paymentIntent.status === "succeeded") {
        setPaymentStatus("success");

        // Confirm payment on server
        const confirmResponse = await fetch("/api/stripe/confirm-payment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            paymentIntentId: paymentIntent.id,
          }),
        });

        const confirmData = await confirmResponse.json();

        if (confirmData.success) {
          onPaymentSuccess(confirmData.bookingId);
        } else {
          throw new Error("Failed to confirm booking");
        }
      }
    } catch (error) {
      console.error("Payment error:", error);
      setPaymentStatus("error");
      setErrorMessage(
        error instanceof Error ? error.message : "Payment failed",
      );
      onPaymentError(error instanceof Error ? error.message : "Payment failed");
    } finally {
      setIsLoading(false);
      onProcessingChange?.(false);
    }
  };

  if (paymentStatus === "success") {
    return (
      <div className="py-4">
        <CheckCircle
          aria-hidden="true"
          className="mb-4 h-10 w-10"
          strokeWidth={1.25}
        />
        <h3 className="egp-h3 m-0 mb-2">Payment received</h3>
        <p className="m-0">
          Your booking has been confirmed. You will receive a confirmation email
          shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Stripe Payment Form */}
      <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit}>
        <div className="rounded-3xl bg-paper p-[clamp(16px,2vw,24px)]">
          <PaymentElement
            options={{
              layout: "tabs",
            }}
          />
        </div>

        {/* Error Message */}
        {paymentStatus === "error" && <PaymentError message={errorMessage} />}

        {/* Submit Button */}
        <div>
          <button
            className="egp-btn w-full sm:w-auto"
            disabled={!stripe || !elements || isLoading}
            type="submit"
          >
            {isLoading ? "Processing…" : `Pay £${chargeAmount.toFixed(2)}`}
          </button>
        </div>
      </form>
      <p className="m-0 text-sm text-muted">
        Your payment is encrypted and handled by Stripe.
      </p>
    </div>
  );
}

export default function StripePaymentForm(props: StripePaymentFormProps) {
  const [clientSecret, setClientSecret] = useState<string>("");
  const [isInitializing, setIsInitializing] = useState(false);
  const [initError, setInitError] = useState<string>("");

  const handleInitializePayment = async () => {
    // Validate required data
    if (
      !props.amount ||
      props.amount <= 0 ||
      !props.selectedDate ||
      !props.selectedTime ||
      props.services.length === 0
    ) {
      setInitError(
        "Please complete all booking details before proceeding to payment.",
      );

      return;
    }

    // Validate customer data - must have at least first name and email
    // Check if customerData exists and has required fields
    if (!props.customerData) {
      setInitError(
        'Please fill in your details in the "Your Details" step before proceeding to payment.',
      );

      return;
    }

    const firstName = props.customerData.firstName?.trim() || "";
    const email = props.customerData.email?.trim() || "";

    if (!firstName || !email) {
      setInitError(
        'Please fill in your details (at least first name and email) in the "Your Details" step before proceeding to payment.',
      );

      return;
    }

    // Build customer name properly
    const customerFirstName = firstName;
    const customerLastName = props.customerData.lastName?.trim() || "";
    const customerName = customerLastName
      ? `${customerFirstName} ${customerLastName}`
      : customerFirstName;
    const customerEmail = email;
    const customerPhone = props.customerData.phone?.trim() || "";

    setIsInitializing(true);
    setInitError("");
    props.onProcessingChange?.(true);

    try {
      const chargeAmount = props.amountToCharge ?? props.amount;
      const metadata: Record<string, string> = {
        services: JSON.stringify(props.services),
        selectedDate: props.selectedDate,
        selectedTime: props.selectedTime,
        teamMemberId: props.teamMemberId || "",
        serviceDurationMinutes: props.serviceDurationMinutes?.toString() || "",
        customerName: customerName,
        customerEmail: customerEmail,
        customerPhone: customerPhone,
        timestamp: new Date().toISOString(),
      };

      if (props.depositMetadata?.isDeposit) {
        metadata.isDeposit = "true";
        metadata.totalAmount = String(props.depositMetadata.totalAmount);
        metadata.depositAmount = String(props.depositMetadata.depositAmount);
        metadata.remainingAmount = String(
          props.depositMetadata.remainingAmount,
        );
      }
      const response = await fetch("/api/stripe/create-payment-intent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: chargeAmount,
          metadata,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || "Failed to initialize payment";

        setInitError(errorMessage);
        setIsInitializing(false);
        props.onProcessingChange?.(false);

        if (errorData.code === "SLOT_TAKEN") {
          props.onSlotTaken?.();
        }

        return;
      }

      const data = await response.json();

      if (data.clientSecret) {
        setClientSecret(data.clientSecret);
      } else {
        setInitError("Failed to initialize payment. Please try again.");
      }
    } catch (error) {
      console.error("Error creating payment intent:", error);
      setInitError(
        error instanceof Error
          ? error.message
          : "Failed to initialize payment. Please try again.",
      );
    } finally {
      setIsInitializing(false);
      props.onProcessingChange?.(false);
    }
  };

  const chargeAmount = props.amountToCharge ?? props.amount;
  const isFreeBooking = chargeAmount <= 0;

  // When amount is 0, show free-booking confirmation directly (no Stripe, no "Pay £0.00 Now")
  if (isFreeBooking) {
    return (
      <FreeBookingConfirmation
        customerData={props.customerData}
        selectedDate={props.selectedDate}
        selectedTime={props.selectedTime}
        serviceDurationMinutes={props.serviceDurationMinutes}
        services={props.services}
        teamMemberId={props.teamMemberId}
        onPaymentError={props.onPaymentError}
        onPaymentSuccess={props.onPaymentSuccess}
        onProcessingChange={props.onProcessingChange}
        onSlotTaken={props.onSlotTaken}
      />
    );
  }

  // Show initialization button if payment intent hasn't been created yet
  if (!clientSecret) {
    return (
      <div className="space-y-4 sm:space-y-6">
        {/* Error Message */}
        {initError && <PaymentError message={initError} />}

        {/* Initialize Payment Button */}
        <div>
          <button
            className="egp-btn w-full sm:w-auto"
            disabled={isInitializing}
            type="button"
            onClick={handleInitializePayment}
          >
            {isInitializing
              ? "One moment…"
              : `Continue to payment, £${chargeAmount.toFixed(2)}`}
          </button>
        </div>
        <p className="m-0 text-sm text-muted">
          Your payment is encrypted and handled by Stripe.
        </p>
      </div>
    );
  }

  // Once clientSecret is available, show the payment form
  const options = {
    clientSecret,
    appearance: {
      theme: "stripe" as const,
      variables: {
        colorPrimary: "#464C45",
        colorBackground: "#ffffff",
        colorText: "#1F231E",
        colorDanger: "#ef4444",
        fontFamily: "Montserrat, system-ui, sans-serif",
        spacingUnit: "5px",
        borderRadius: "16px",
      },
    },
  };

  return (
    <Elements options={options} stripe={stripePromise}>
      <PaymentForm {...props} onProcessingChange={props.onProcessingChange} />
    </Elements>
  );
}
