"use client";

import { useState } from "react";
import { Star } from "lucide-react";

import { useReviews } from "@/hooks/useReviews";
import { useToast, ToastMessages } from "@/components/Toast";

// Helpers
function isValidEmail(value: string) {
  if (!value) return false;

  return /\S+@\S+\.\S+/.test(value.trim());
}

function getValidationMessage(formData: {
  name: string;
  email: string;
  message: string;
  rating: number;
}) {
  if (!formData.name.trim()) return "Name is required.";
  if (formData.name.trim().length < 2)
    return "Name must be at least 2 characters.";
  // Email is optional, but if provided, it must be valid
  if (formData.email.trim() && !isValidEmail(formData.email))
    return "Please enter a valid email.";
  if (!formData.message.trim()) return "Review message is required.";
  if (formData.message.trim().length < 20)
    return "Review must be at least 20 characters.";
  if (formData.message.trim().length > 1000)
    return "Review cannot exceed 1000 characters.";
  if (formData.rating < 1) return "Please select a rating.";

  return "";
}

export function ReviewForm() {
  const { addReview } = useReviews();
  const { showSuccess, showError } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    rating: 5,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<null | {
    success: boolean;
    message: string;
  }>(null);

  const nameInvalid = formData.name !== "" && formData.name.trim().length < 2;
  // Email is optional, only validate format if provided
  const emailInvalid =
    formData.email.trim() !== "" && !isValidEmail(formData.email);
  const messageTooShort =
    formData.message !== "" && formData.message.trim().length < 20;
  const messageTooLong = formData.message.trim().length > 1000;
  const messageInvalid =
    formData.message !== "" && (messageTooShort || messageTooLong);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const validationMessage = getValidationMessage(formData);

      if (validationMessage) {
        showError(
          ToastMessages.general.validationError.title,
          validationMessage,
        );
        setIsSubmitting(false);

        return;
      }

      await addReview({
        customer_name: formData.name,
        customer_email: formData.email,
        rating: formData.rating,
        title: "",
        comment: formData.message,
        message: formData.message,
        is_featured: false,
      });
      showSuccess(
        ToastMessages.reviews.submitted.title,
        ToastMessages.reviews.submitted.message,
      );

      setSubmitResult({
        success: true,
        message:
          "Thank you! Your review has been submitted and is awaiting approval.",
      });

      setTimeout(() => {
        setSubmitResult(null);
        setFormData({ name: "", email: "", message: "", rating: 5 });
      }, 5000);
    } catch (err: any) {
      showError(
        ToastMessages.reviews.error.title,
        err.message || ToastMessages.reviews.error.message,
      );
      setSubmitResult({
        success: false,
        message: "There was an error submitting your review. Please try again.",
      });

      setTimeout(() => {
        setSubmitResult(null);
      }, 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitResult) {
    return (
      <div
        className="egp-rise rounded-4xl bg-white p-[clamp(19px,2.96vw,41px)]"
        role="status"
      >
        <h2 className="egp-h3 m-0">
          {submitResult.success ? "Review submitted" : "Error occurred"}
        </h2>
        <p className="m-0 mt-4">{submitResult.message}</p>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="rounded-4xl bg-white p-[clamp(18px,2.52vw,38px)]"
      id="leave-review"
      onSubmit={handleSubmit}
    >
      <h2 className="egp-h3 m-0">Share your experience</h2>
      <fieldset className="m-0 mt-8 border-0 p-0">
        <legend className="egp-label p-0">
          How would you rate your experience?
        </legend>
        <div className="-ml-2 flex">
          {[1, 2, 3, 4, 5].map((value) => (
            <label
              key={value}
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-transform duration-300 ease-egp focus-within:ring-2 focus-within:ring-egp-green hover:scale-110"
            >
              <input
                checked={formData.rating === value}
                className="sr-only"
                name="rating"
                type="radio"
                value={value}
                onChange={() =>
                  setFormData((prev) => ({ ...prev, rating: value }))
                }
              />
              <Star
                aria-hidden="true"
                className={`h-8 w-8 transition-colors ${formData.rating >= value ? "fill-egp-green text-egp-green" : "text-sage"}`}
                strokeWidth={1.25}
              />
              <span className="sr-only">
                {value} {value === 1 ? "star" : "stars"}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-7 grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="egp-label">Full name</span>
          <input
            required
            aria-invalid={nameInvalid}
            autoComplete="name"
            className="egp-field"
            placeholder="John Doe"
            value={formData.name}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, name: event.target.value }))
            }
          />
        </label>
        <label className="block">
          <span className="egp-label">Email (optional)</span>
          <input
            aria-invalid={emailInvalid}
            autoComplete="email"
            className="egp-field"
            placeholder="john@example.com"
            type="email"
            value={formData.email}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, email: event.target.value }))
            }
          />
        </label>
      </div>
      <label className="mt-6 block">
        <span className="egp-label">Your review</span>
        <textarea
          required
          aria-describedby="review-length"
          aria-invalid={messageInvalid}
          className="egp-field min-h-[170px] py-4"
          maxLength={1000}
          placeholder="Share details about your experience with our services..."
          value={formData.message}
          onChange={(event) =>
            setFormData((prev) => ({ ...prev, message: event.target.value }))
          }
        />
      </label>
      <p
        className="m-0 mt-2 flex justify-between gap-4 text-sm text-muted"
        id="review-length"
      >
        <span>Minimum 20 characters</span>
        <span>{formData.message.trim().length} / 1000</span>
      </p>
      {emailInvalid && (
        <p className="m-0 mt-3 text-danger">Please enter a valid email.</p>
      )}
      <button
        className="egp-btn mt-8 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isSubmitting || Boolean(getValidationMessage(formData))}
        type="submit"
      >
        {isSubmitting ? "Submitting..." : "Submit review"}
      </button>
      <p className="m-0 mt-4 text-sm text-muted">
        Your review will be published after our team approves it. Your email is
        never shown.
      </p>
    </form>
  );
}
