"use client";
import { Button, Card, CardBody, Chip, Spinner } from "@heroui/react";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";

import { ConfirmationModal } from "@/components/ConfirmationModal";
import { useToast } from "@/components/Toast";
import { useReviews } from "@/hooks/useReviews";

export function AdminReviewsManager() {
  const { reviews, isLoading, error, approveReview, deleteReview, refetch } =
    useReviews(true);
  const { showSuccess, showError } = useToast();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [processing, setProcessing] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const reviewsPerPage = 6;

  // Calculate pagination
  const totalReviews = reviews.length;
  const approvedReviews = reviews.filter((r) => r.is_approved).length;
  const pendingReviews = reviews.filter((r) => !r.is_approved).length;
  const totalPages = Math.ceil(totalReviews / reviewsPerPage);
  const startIndex = (currentPage - 1) * reviewsPerPage;
  const endIndex = startIndex + reviewsPerPage;
  const currentReviews = reviews.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleApproveClick = (review: any) => {
    setSelectedReview(review);
    setShowApproveModal(true);
  };

  const handleDeleteClick = (review: any) => {
    setSelectedReview(review);
    setShowDeleteModal(true);
  };

  const handleApproveConfirm = async () => {
    if (!selectedReview) return;

    setProcessing(true);
    try {
      await approveReview(selectedReview.id, true);
      showSuccess(
        "Review Approved",
        "The review has been approved and is now visible to customers.",
      );
      setShowApproveModal(false);
      setSelectedReview(null);
    } catch (error) {
      showError("Error", "Failed to approve review. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedReview) return;

    setProcessing(true);
    try {
      await deleteReview(selectedReview.id);
      showSuccess("Review Deleted", "The review has been permanently deleted.");
      setShowDeleteModal(false);
      setSelectedReview(null);
    } catch (error) {
      showError("Error", "Failed to delete review. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (isApproved: boolean) => {
    return (
      <Chip
        color={isApproved ? "success" : "warning"}
        size="sm"
        startContent={
          isApproved ? (
            <CheckCircle className="w-3 h-3" />
          ) : (
            <AlertCircle className="w-3 h-3" />
          )
        }
        variant="flat"
      >
        {isApproved ? "Approved" : "Pending"}
      </Chip>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8 sm:py-12">
        <Spinner size="lg" />
        <span className="ml-3 text-default-500">Loading reviews...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card
        shadow="none"
        className="border-danger-200 dark:border-danger-200 bg-danger-50 dark:bg-danger-100"
      >
        <CardBody className="p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-danger-500 mr-2" />
            <span className="text-danger-700 dark:text-danger-700">
              {error}
            </span>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-4 sm:space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 md:grid-cols-4">
        <Card shadow="none" className="hover:shadow-lg transition-shadow">
          <CardBody className="p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="mb-1 text-xl font-light tracking-[-0.02em] sm:text-2xl">
                  {totalReviews}
                </p>
                <p className="text-[11px] leading-tight text-default-500 sm:text-xs">
                  Total Reviews
                </p>
              </div>
              <div className="hidden p-3 sm:block bg-primary-100 dark:bg-primary-100 rounded-2xl">
                <Star className="w-5 h-5 text-primary-600 dark:text-primary-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="hover:shadow-lg transition-shadow">
          <CardBody className="p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="mb-1 text-xl font-light tracking-[-0.02em] sm:text-2xl">
                  {approvedReviews}
                </p>
                <p className="text-[11px] leading-tight text-default-500 sm:text-xs">
                  Approved
                </p>
              </div>
              <div className="hidden p-3 sm:block bg-success-100 dark:bg-success-100 rounded-2xl">
                <CheckCircle className="w-5 h-5 text-success-600 dark:text-success-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card shadow="none" className="hover:shadow-lg transition-shadow">
          <CardBody className="p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="mb-1 text-xl font-light tracking-[-0.02em] sm:text-2xl">
                  {pendingReviews}
                </p>
                <p className="text-[11px] leading-tight text-default-500 sm:text-xs">
                  Pending
                </p>
              </div>
              <div className="hidden p-3 sm:block bg-warning-100 dark:bg-warning-100 rounded-2xl">
                <AlertCircle className="w-5 h-5 text-warning-600 dark:text-warning-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <div className="col-span-3 flex items-center md:col-span-1">
          <Button
            className="min-h-[44px] w-full bg-white dark:bg-gray-800"
            radius="full"
            startContent={<RefreshCw className="h-4 w-4" />}
            onPress={() => refetch()}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Reviews Grid */}
      {reviews.length === 0 ? (
        <Card shadow="none">
          <CardBody className="p-8 sm:p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-default-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-default-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">No reviews yet</h3>
            <p className="text-default-500">
              Customer reviews will appear here once they're submitted.
            </p>
          </CardBody>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentReviews.map((review) => (
              <Card
                shadow="none"
                key={review.id}
                className="border border-divider hover:shadow-lg transition-shadow"
              >
                <CardBody className="p-4 sm:p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="relative">
                          <div className="w-12 h-12 bg-egp-green dark:bg-brand-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-lg">
                              {review.customer_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-success-500 rounded-full border-2 border-background" />
                        </div>
                        <div>
                          <h3 className="font-medium">
                            {review.customer_name}
                          </h3>
                          <p className="text-xs text-default-500">
                            {new Date(review.created_at).toLocaleDateString(
                              "en-GB",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                    {getStatusBadge(review.is_approved)}
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating
                            ? "text-warning fill-warning"
                            : "text-default-300"
                        }`}
                      />
                    ))}
                    <span className="text-sm font-medium text-default-600 ml-2">
                      {review.rating}/5
                    </span>
                  </div>

                  {/* Comment */}
                  <p className="text-default-700 text-sm leading-relaxed mb-4 line-clamp-3">
                    {review.comment}
                  </p>

                  {/* Customer Email */}
                  {review.customer_email && (
                    <div className="flex items-center gap-2 mb-4 text-xs text-default-500">
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                      </svg>
                      {review.customer_email}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-divider">
                    {!review.is_approved && (
                      <Button
                        radius="full"
                        className="flex-1"
                        color="primary"
                        startContent={<CheckCircle className="w-4 h-4" />}
                        onPress={() => handleApproveClick(review)}
                      >
                        Approve
                      </Button>
                    )}
                    <Button
                      radius="full"
                      className="ml-auto text-danger"
                      variant="light"
                      startContent={<Trash2 className="w-4 h-4" />}
                      onPress={() => handleDeleteClick(review)}
                    >
                      Delete
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-5 sm:mt-8">
              <Button
                radius="full"
                isDisabled={currentPage === 1}
                size="sm"
                variant="bordered"
                onPress={() => handlePageChange(currentPage - 1)}
              >
                Previous
              </Button>

              {/* Page Numbers */}
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <Button
                      radius="full"
                      key={page}
                      color={currentPage === page ? "primary" : "default"}
                      size="sm"
                      variant={currentPage === page ? "solid" : "bordered"}
                      onPress={() => handlePageChange(page)}
                    >
                      {page}
                    </Button>
                  ),
                )}
              </div>

              <Button
                radius="full"
                isDisabled={currentPage === totalPages}
                size="sm"
                variant="bordered"
                onPress={() => handlePageChange(currentPage + 1)}
              >
                Next
              </Button>
            </div>
          )}

          {/* Page Info */}
          {totalPages > 1 && (
            <div className="text-center text-sm text-default-500 mt-4">
              Showing {startIndex + 1}-{Math.min(endIndex, totalReviews)} of{" "}
              {totalReviews} reviews
            </div>
          )}
        </>
      )}

      {/* Confirmation Modals */}
      {showApproveModal && selectedReview && (
        <ConfirmationModal
          cancelText="Cancel"
          confirmText="Approve Review"
          isDestructive={false}
          isLoading={processing}
          isOpen={showApproveModal}
          message={`Are you sure you want to approve this review from ${selectedReview.customer_name}? Once approved, it will be visible to all customers on your website.`}
          title="Approve Review"
          onClose={() => setShowApproveModal(false)}
          onConfirm={handleApproveConfirm}
        />
      )}

      {showDeleteModal && selectedReview && (
        <ConfirmationModal
          cancelText="Cancel"
          confirmText="Delete Review"
          isDestructive={true}
          isLoading={processing}
          isOpen={showDeleteModal}
          message={`Are you sure you want to permanently delete this review from ${selectedReview.customer_name}? This action cannot be undone.`}
          title="Delete Review"
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  );
}
