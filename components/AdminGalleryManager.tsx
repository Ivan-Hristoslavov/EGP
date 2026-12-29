"use client";

import { Button, Card, CardBody, Spinner } from "@heroui/react";
import React, { useState, useEffect, useMemo } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { useGallery } from "@/hooks/useGallery";
import { useServices } from "@/hooks/useServices";
import { GalleryItem } from "@/types";
import { useToast, ToastMessages } from "@/components/Toast";
import { useConfirmation } from "@/hooks/useConfirmation";
import { ConfirmationModal } from "@/components/ConfirmationModal";
import { getSupportedFormatsText, processImageFile } from "@/lib/image-utils";
import Pagination from "@/components/Pagination";

export function AdminGalleryManager({
  triggerModal,
}: {
  triggerModal?: boolean;
}) {
  const {
    galleryItems,
    loading,
    error,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
  } = useGallery();
  const { services, isLoading: servicesLoading } = useServices();
  const { showSuccess, showError } = useToast();
  const { confirm, modalProps } = useConfirmation();

  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Handle trigger from parent component
  useEffect(() => {
    if (triggerModal) {
      // Clear editing state and reset form
      setEditingItem(null);
      setFormData({ ...defaultItem });
      setBeforeImage(null);
      setAfterImage(null);
      setBeforeImagePreview("");
      setAfterImagePreview("");
      setImageErrors({});
      setFieldErrors({});
      setUseCustomLocation(false);
      setShowAddForm(true);
    }
  }, [triggerModal]);

  // Image file states
  const [beforeImage, setBeforeImage] = useState<File | null>(null);
  const [afterImage, setAfterImage] = useState<File | null>(null);

  // Location selection state
  const [useCustomLocation, setUseCustomLocation] = useState(false);
  const [beforeImagePreview, setBeforeImagePreview] = useState<string>("");
  const [afterImagePreview, setAfterImagePreview] = useState<string>("");
  const [imageErrors, setImageErrors] = useState<{
    before?: string;
    after?: string;
  }>({});
  const [fieldErrors, setFieldErrors] = useState<{
    title?: boolean;
    category_id?: boolean;
    service_id?: boolean;
    completion_date?: boolean;
    before?: boolean;
    after?: boolean;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewSliderPosition, setPreviewSliderPosition] = useState(50);

  const defaultItem = {
    title: "",
    description: "",
    before_image_url: "",
    after_image_url: "",
    project_type: "",
    location: "",
    completion_date: "",
    service_id: undefined as string | undefined,
    category_id: undefined as string | undefined,
    order: 0,
    is_featured: false,
  };

  const [formData, setFormData] = useState(defaultItem);

  // Group categories by main tab
  const categoriesByMainTab = useMemo(() => {
    const grouped: Record<
      string,
      Array<{ id: string; name: string; slug: string }>
    > = {};

    services.forEach((service) => {
      const mainTabSlug = service.main_tab.slug;
      const categoryId = service.category.id;

      if (!grouped[mainTabSlug]) {
        grouped[mainTabSlug] = [];
      }
      const exists = grouped[mainTabSlug].some((cat) => cat.id === categoryId);

      if (!exists) {
        grouped[mainTabSlug].push({
          id: service.category.id,
          name: service.category.name,
          slug: service.category.slug,
        });
      }
    });

    return grouped;
  }, [services]);

  // Get services filtered by selected category
  const filteredServices = useMemo(() => {
    if (!formData.category_id) return services;

    return services.filter(
      (service) => service.category.id === formData.category_id,
    );
  }, [services, formData.category_id]);

  // Get main tabs list
  const mainTabs = useMemo(() => {
    const tabs = new Map<string, { id: string; name: string; slug: string }>();

    services.forEach((service) => {
      if (!tabs.has(service.main_tab.slug)) {
        tabs.set(service.main_tab.slug, {
          id: service.main_tab.id,
          name: service.main_tab.name,
          slug: service.main_tab.slug,
        });
      }
    });

    return Array.from(tabs.values());
  }, [services]);

  const handleImageUpload = async (file: File, type: "before" | "after") => {
    try {
      // Validate the file first
      const validation = await processImageFile(file, 10, false); // Don't compress yet

      // Clear error and set file
      setImageErrors((prev) => ({ ...prev, [type]: undefined }));
      setFieldErrors((prev) => ({ ...prev, [type]: false }));

      // Use processed file (HEIC converted to JPEG in browser when possible)
      const fileToUse = validation.file;

      if (type === "before") {
        if (beforeImagePreview && beforeImagePreview.startsWith("blob:")) {
          URL.revokeObjectURL(beforeImagePreview);
        }
        setBeforeImage(fileToUse);
        setBeforeImagePreview(URL.createObjectURL(fileToUse));
      } else {
        if (afterImagePreview && afterImagePreview.startsWith("blob:")) {
          URL.revokeObjectURL(afterImagePreview);
        }
        setAfterImage(fileToUse);
        setAfterImagePreview(URL.createObjectURL(fileToUse));
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to process image";

      setImageErrors((prev) => ({
        ...prev,
        [type]: errorMessage,
      }));

      // Show toast error for better user feedback
      showError(
        "Image Upload Error",
        `Failed to process ${type} image: ${errorMessage}`,
      );
    }
  };

  const clearImage = (type: "before" | "after") => {
    if (type === "before") {
      // Revoke the object URL to free memory
      if (beforeImagePreview && beforeImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(beforeImagePreview);
      }
      setBeforeImage(null);
      setBeforeImagePreview("");
      if (editingItem) {
        setFormData((prev) => ({ ...prev, before_image_url: "" }));
      }
    } else {
      // Revoke the object URL to free memory
      if (afterImagePreview && afterImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(afterImagePreview);
      }
      setAfterImage(null);
      setAfterImagePreview("");
      if (editingItem) {
        setFormData((prev) => ({ ...prev, after_image_url: "" }));
      }
    }
  };

  const uploadImages = async (): Promise<{
    beforeUrl: string;
    afterUrl: string;
  }> => {
    const formDataUpload = new FormData();

    if (beforeImage) {
      formDataUpload.append("beforeImage", beforeImage);
    }
    if (afterImage) {
      formDataUpload.append("afterImage", afterImage);
    }

    // If editing and no new images, keep existing URLs
    if (!beforeImage && !afterImage && editingItem) {
      return {
        beforeUrl: formData.before_image_url,
        afterUrl: formData.after_image_url,
      };
    }

    const response = await fetch("/api/gallery/upload-images", {
      method: "POST",
      body: formDataUpload,
    });

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ error: "Unknown error" }));

      throw new Error(
        errorData.error || `Upload failed with status ${response.status}`,
      );
    }

    const result = await response.json();

    return {
      beforeUrl: result.beforeUrl || formData.before_image_url,
      afterUrl: result.afterUrl || formData.after_image_url,
    };
  };

  const handleSave = async () => {
    // Validate required fields and set red borders
    const errors: typeof fieldErrors = {};

    if (!formData.title?.trim()) errors.title = true;
    if (!formData.category_id) errors.category_id = true;
    if (!formData.service_id) errors.service_id = true;
    if (!formData.completion_date) errors.completion_date = true;
    if (!editingItem) {
      if (!beforeImage && !formData.before_image_url) errors.before = true;
      if (!afterImage && !formData.after_image_url) errors.after = true;
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      showError(
        "Validation Error",
        "Please fill in all required fields (marked in red) and upload both before and after images for new items.",
      );

      return;
    }

    // Prevent double submit
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      // Upload images first (only if new images are provided)
      let beforeUrl = formData.before_image_url;
      let afterUrl = formData.after_image_url;

      if (beforeImage || afterImage) {
        try {
          const uploadResult = await uploadImages();

          beforeUrl = uploadResult.beforeUrl || beforeUrl;
          afterUrl = uploadResult.afterUrl || afterUrl;
        } catch (uploadError) {
          showError(
            "Upload Error",
            uploadError instanceof Error
              ? uploadError.message
              : "Failed to upload images. Please try again.",
          );
          setIsSubmitting(false);

          return;
        }
      }

      const itemData = {
        ...formData,
        before_image_url: beforeUrl,
        after_image_url: afterUrl,
      };

      console.log("Saving gallery item:", itemData);

      if (editingItem) {
        await updateGalleryItem(editingItem.id, itemData);
        showSuccess(
          ToastMessages.gallery.itemUpdated.title,
          ToastMessages.gallery.itemUpdated.message,
        );
        setEditingItem(null);
        setShowAddForm(false);
      } else {
        await addGalleryItem({
          ...itemData,
          is_active: true,
        });
        showSuccess(
          ToastMessages.gallery.itemAdded.title,
          ToastMessages.gallery.itemAdded.message,
        );
        setShowAddForm(false);
      }
      // Reset form and images
      setFormData({ ...defaultItem });
      setBeforeImage(null);
      setAfterImage(null);
      setUseCustomLocation(false);

      // Revoke object URLs before clearing
      if (beforeImagePreview && beforeImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(beforeImagePreview);
      }
      if (afterImagePreview && afterImagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(afterImagePreview);
      }

      setBeforeImagePreview("");
      setAfterImagePreview("");
      setImageErrors({});
      setFieldErrors({});
    } catch (err) {
      console.error("Save error:", err);
      showError(
        ToastMessages.gallery.error.title,
        err instanceof Error
          ? err.message
          : ToastMessages.gallery.error.message,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdd = () => {
    // Clear editing state
    setEditingItem(null);

    // Reset form data to defaults
    setFormData({ ...defaultItem });

    // Clear all image states and validation errors
    setBeforeImage(null);
    setAfterImage(null);
    setBeforeImagePreview("");
    setAfterImagePreview("");
    setImageErrors({});
    setFieldErrors({});
    setUseCustomLocation(false);

    // Show the form
    setShowAddForm(true);
  };

  const handleEdit = (item: GalleryItem) => {
    setEditingItem(item);
    setFieldErrors({});
    // Location is free text (areas feature not used)
    setUseCustomLocation(!!item.location);

    setFormData({
      title: item.title,
      description: item.description || "",
      before_image_url: item.before_image_url || item.image_url || "",
      after_image_url: item.after_image_url || item.image_url || "",
      project_type: item.project_type || "",
      location: item.location || "",
      completion_date: item.completion_date || "",
      service_id: item.service_id,
      category_id: item.category_id,
      order: item.order,
      is_featured: item.is_featured || false,
    });

    // Set existing image previews
    setBeforeImagePreview(item.before_image_url || item.image_url || "");
    setAfterImagePreview(item.after_image_url || item.image_url || "");
    setBeforeImage(null);
    setAfterImage(null);
    setImageErrors({});

    setShowAddForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await confirm(
        {
          title: "Delete Gallery Item",
          message:
            "Are you sure you want to delete this gallery item? This action cannot be undone.",
          confirmText: "Delete",
          cancelText: "Cancel",
          isDestructive: true,
        },
        async () => {
          await deleteGalleryItem(id);
          showSuccess(
            ToastMessages.gallery.itemDeleted.title,
            ToastMessages.gallery.itemDeleted.message,
          );
        },
      );
    } catch (err) {
      showError(
        ToastMessages.gallery.error.title,
        ToastMessages.gallery.error.message,
      );
    }
  };

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  const totalPages = Math.ceil(galleryItems.length / itemsPerPage);
  const paginatedItems = galleryItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  if (loading) {
    return (
      <Card shadow="none" className="shadow-sm">
        <CardBody className="flex min-h-[320px] flex-col items-center justify-center gap-4 py-10 sm:py-16">
          <Spinner color="primary" size="lg" />
          <p className="text-sm text-default-500">Loading gallery…</p>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-2 sm:space-y-3">
      <div className="flex sm:justify-end">
        <Button
          className="min-h-[46px] max-sm:w-full"
          color="primary"
          radius="full"
          startContent={<Plus className="h-5 w-5" />}
          onPress={handleAdd}
        >
          Add before and after
        </Button>
      </div>

      {/* Gallery Items */}
      <>
        {/* Existing Gallery Items */}
        {/* Gallery Items List */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2 sm:gap-3 items-stretch">
          {paginatedItems.map((item) => (
            <article
              key={item.id}
              className="flex min-w-0 flex-col rounded-3xl bg-white p-3 dark:bg-gray-800 sm:p-4"
            >
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ["Before", item.before_image_url],
                    ["After", item.after_image_url],
                  ] as const
                ).map(([label, src]) => (
                  <div
                    key={label}
                    className="relative aspect-square overflow-hidden rounded-2xl bg-paper dark:bg-gray-700"
                  >
                    {src ? (
                      <img
                        alt={`${item.title || "Treatment"}, ${label.toLowerCase()}`}
                        className="absolute inset-0 h-full w-full object-cover object-top"
                        src={src}
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center text-sm">
                        No image
                      </span>
                    )}
                    <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-ink">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex flex-1 items-start justify-between gap-2 pl-1">
                <div className="min-w-0">
                  <h3 className="m-0 text-base font-medium leading-snug">
                    {item.title || "No title"}
                  </h3>
                  <p className="m-0 text-sm text-gray-600 dark:text-gray-300">
                    {[
                      item.service?.name ?? item.category?.name,
                      item.completion_date &&
                        new Date(item.completion_date).toLocaleDateString(
                          "en-GB",
                        ),
                      item.is_featured && "Featured",
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
                <div className="-mr-1 flex shrink-0">
                  <Button
                    isIconOnly
                    aria-label={`Edit ${item.title || "photos"}`}
                    className="h-11 w-11 min-w-11"
                    radius="full"
                    variant="light"
                    onPress={() => handleEdit(item)}
                  >
                    <Pencil className="h-[18px] w-[18px]" />
                  </Button>
                  <Button
                    isIconOnly
                    aria-label={`Delete ${item.title || "photos"}`}
                    className="h-11 w-11 min-w-11 text-danger"
                    radius="full"
                    variant="light"
                    onPress={() =>
                      void confirm(
                        {
                          title: "Delete photos",
                          message: `Delete "${item.title || "these photos"}"? The before and after photos are removed for good.`,
                          confirmText: "Delete",
                          cancelText: "Cancel",
                          isDestructive: true,
                        },
                        async () => {
                          await deleteGalleryItem(item.id);
                        },
                      )
                    }
                  >
                    <Trash2 className="h-[18px] w-[18px]" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination */}
        <Pagination
          className="mt-5 sm:mt-8"
          currentPage={currentPage}
          limit={itemsPerPage}
          totalCount={galleryItems.length}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />

        {/* Add/Edit Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-paper dark:bg-gray-800 rounded-4xl shadow-2xl max-w-5xl w-full max-h-[92vh] overflow-y-auto border border-white/60 dark:border-white/10">
              {/* Modal Header */}
              <div className="flex items-start justify-between p-4 sm:p-6 border-b border-brand-100/60 dark:border-gray-800 sticky top-0 bg-paper dark:bg-gray-800 z-10">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200 text-xs font-semibold uppercase tracking-wide">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />
                    Before & After creator
                  </div>
                  <h3 className="text-xl md:text-2xl font-light tracking-[-0.02em] text-gray-900 dark:text-white flex items-center gap-2">
                    <svg
                      className="w-5 h-5 text-brand-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                    {editingItem
                      ? "Edit transformation"
                      : "Add new Before & After"}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 max-w-xl">
                    {editingItem
                      ? "Refine the story, treatment details, and visuals for this transformation."
                      : "Capture the treatment, date, and beautiful results with a clear before & after comparison."}
                  </p>
                </div>
                <button
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingItem(null);
                    setFormData({ ...defaultItem });
                    setBeforeImage(null);
                    setAfterImage(null);
                    setFieldErrors({});
                    if (
                      beforeImagePreview &&
                      beforeImagePreview.startsWith("blob:")
                    ) {
                      URL.revokeObjectURL(beforeImagePreview);
                    }
                    if (
                      afterImagePreview &&
                      afterImagePreview.startsWith("blob:")
                    ) {
                      URL.revokeObjectURL(afterImagePreview);
                    }
                    setBeforeImagePreview("");
                    setUseCustomLocation(false);
                    setAfterImagePreview("");
                    setImageErrors({});
                  }}
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M6 18L18 6M6 6l12 12"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                    />
                  </svg>
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 md:p-7 space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 lg:items-stretch">
                  {/* Column 1 – Treatment details (date pinned to bottom of column) */}
                  <div className="lg:col-span-1 flex flex-col rounded-3xl bg-white/80 dark:bg-gray-900/70 border border-gray-100 dark:border-gray-800 p-4 md:p-5 shadow-sm h-full min-h-[260px]">
                    <div className="pb-3 border-b border-gray-100 dark:border-gray-800 shrink-0">
                      <h5 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200 text-[11px]">
                          1
                        </span>
                        Treatment details
                      </h5>
                    </div>

                    <div className="flex flex-col flex-1 min-h-0 gap-4 pt-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          Treatment Category *
                        </label>
                        <select
                          required
                          className={`w-full px-3 py-2.5 text-sm border-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-brand-500 transition-all ${
                            fieldErrors.category_id
                              ? "border-red-500 focus:border-red-500"
                              : "border-gray-200 dark:border-gray-700 focus:border-brand-500"
                          }`}
                          disabled={servicesLoading || isSubmitting}
                          value={formData.category_id || ""}
                          onChange={(e) => {
                            setFieldErrors((prev) => ({
                              ...prev,
                              category_id: false,
                            }));
                            setFormData((prev) => ({
                              ...prev,
                              category_id: e.target.value || undefined,
                              service_id: undefined,
                            }));
                          }}
                        >
                          <option value="">Select treatment area...</option>
                          {mainTabs.map((mainTab) => (
                            <optgroup key={mainTab.slug} label={mainTab.name}>
                              {categoriesByMainTab[mainTab.slug]?.map(
                                (category) => (
                                  <option key={category.id} value={category.id}>
                                    {category.name}
                                  </option>
                                ),
                              )}
                            </optgroup>
                          ))}
                        </select>
                        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                          Face, body, lips and more.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          Specific Treatment *
                        </label>
                        <select
                          required
                          className={`w-full px-3 py-2.5 text-sm border-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-brand-500 transition-all ${
                            fieldErrors.service_id
                              ? "border-red-500 focus:border-red-500"
                              : "border-gray-200 dark:border-gray-700 focus:border-brand-500"
                          }`}
                          disabled={
                            servicesLoading ||
                            !formData.category_id ||
                            isSubmitting
                          }
                          value={formData.service_id || ""}
                          onChange={(e) => {
                            setFieldErrors((prev) => ({
                              ...prev,
                              service_id: false,
                            }));
                            setFormData((prev) => ({
                              ...prev,
                              service_id: e.target.value || undefined,
                            }));
                          }}
                        >
                          <option value="">Select specific treatment...</option>
                          {filteredServices.map((service) => (
                            <option key={service.id} value={service.id}>
                              {service.name}
                            </option>
                          ))}
                        </select>
                        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                          Choose the exact procedure you performed.
                        </p>
                      </div>

                      <div className="mt-auto pt-3 border-t border-gray-100 dark:border-gray-800">
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          Treatment Date *
                        </label>
                        <input
                          required
                          className={`w-full px-3 py-2.5 text-sm border-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-brand-500 transition-all ${
                            fieldErrors.completion_date
                              ? "border-red-500 focus:border-red-500"
                              : "border-gray-200 dark:border-gray-700 focus:border-brand-500"
                          }`}
                          type="date"
                          value={formData.completion_date}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              completion_date: e.target.value,
                            }))
                          }
                        />
                        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                          When this transformation was completed.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Column 2 – Story / Description */}
                  <div className="lg:col-span-1 flex flex-col rounded-3xl bg-white/80 dark:bg-gray-900/70 border border-gray-100 dark:border-gray-800 p-4 md:p-5 shadow-sm h-full min-h-0">
                    <div className="pb-3 border-b border-gray-100 dark:border-gray-800">
                      <h5 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200 text-[11px]">
                          2
                        </span>
                        Transformation story
                      </h5>
                    </div>

                    <div className="space-y-4 pt-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          Transformation Title *
                        </label>
                        <input
                          required
                          className={`w-full px-3 py-2.5 text-sm border-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-brand-500 transition-all ${
                            fieldErrors.title
                              ? "border-red-500 focus:border-red-500"
                              : "border-gray-200 dark:border-gray-700 focus:border-brand-500"
                          }`}
                          disabled={isSubmitting}
                          placeholder="Natural lip enhancement, subtle mid‑face lift..."
                          type="text"
                          value={formData.title}
                          onChange={(e) => {
                            setFieldErrors((prev) => ({
                              ...prev,
                              title: false,
                            }));
                            setFormData((prev) => ({
                              ...prev,
                              title: e.target.value,
                            }));
                          }}
                        />
                        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                          Short, clear headline for the gallery.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          Description
                        </label>
                        <textarea
                          className="w-full px-3 py-2.5 text-sm border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all resize-none"
                          placeholder="Add context about concerns, approach and outcome. Avoid identifiable personal details."
                          rows={4}
                          value={formData.description || ""}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              description: e.target.value,
                            }))
                          }
                        />
                        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                          Optional narrative for patients browsing results.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                          Treatment area / notes
                        </label>
                        <input
                          className="w-full px-3 py-2.5 text-sm border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all"
                          placeholder="Upper lip, cheeks, jawline..."
                          type="text"
                          value={formData.project_type}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              project_type: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Column 3 – Images & preview */}
                  <div className="lg:col-span-1 flex flex-col space-y-4 rounded-3xl bg-white/90 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-4 md:p-5 shadow-sm h-full min-h-0">
                    <div className="pb-3 border-b border-gray-100 dark:border-gray-800">
                      <div className="flex items-center gap-2">
                        <h5 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 flex items-center gap-2">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200 text-[11px]">
                            3
                          </span>
                          Before & After images
                        </h5>
                      </div>
                      <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                        JPG / PNG / WEBP · up to 10MB
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Before Image */}
                      <div
                        className={
                          fieldErrors.before
                            ? "rounded-xl ring-2 ring-red-500 p-1"
                            : ""
                        }
                      >
                        <p className="text-[11px] font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Before image <span className="text-red-500">*</span>{" "}
                          {editingItem && (
                            <span className="text-[10px] text-gray-500">
                              (leave empty to keep)
                            </span>
                          )}
                        </p>
                        <div className="space-y-2">
                          {!(
                            beforeImagePreview || formData.before_image_url
                          ) && (
                            <button
                              className="w-full h-24 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/70 flex flex-col items-center justify-center text-[11px] text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                              disabled={isSubmitting}
                              type="button"
                              onClick={() => {
                                const input = document.createElement("input");

                                input.type = "file";
                                input.accept = "image/*";
                                input.onchange = (e: any) => {
                                  const file = e.target.files?.[0];

                                  if (file) handleImageUpload(file, "before");
                                };
                                input.click();
                              }}
                            >
                              <span className="mb-1 text-lg">⬆️</span>
                              <span className="font-semibold">
                                Upload before
                              </span>
                              <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                {getSupportedFormatsText()}
                              </span>
                            </button>
                          )}
                          {imageErrors.before && (
                            <p className="text-[11px] text-red-500">
                              {imageErrors.before}
                            </p>
                          )}
                          {(beforeImagePreview ||
                            formData.before_image_url) && (
                            <div className="relative rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-700">
                              <img
                                alt="Before preview"
                                className="w-full h-28 object-cover"
                                src={
                                  beforeImagePreview ||
                                  formData.before_image_url
                                }
                              />
                              <span className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-red-500 text-white">
                                Before
                              </span>
                              <button
                                className="absolute top-1.5 right-1.5 bg-black/70 text-white rounded-full p-1 hover:bg-black/90 transition-colors"
                                type="button"
                                onClick={() => clearImage("before")}
                              >
                                ✕
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* After Image */}
                      <div
                        className={
                          fieldErrors.after
                            ? "rounded-xl ring-2 ring-red-500 p-1"
                            : ""
                        }
                      >
                        <p className="text-[11px] font-medium text-gray-700 dark:text-gray-300 mb-1">
                          After image <span className="text-red-500">*</span>{" "}
                          {editingItem && (
                            <span className="text-[10px] text-gray-500">
                              (leave empty to keep)
                            </span>
                          )}
                        </p>
                        <div className="space-y-2">
                          {!(afterImagePreview || formData.after_image_url) && (
                            <button
                              className="w-full h-24 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/70 flex flex-col items-center justify-center text-[11px] text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                              disabled={isSubmitting}
                              type="button"
                              onClick={() => {
                                const input = document.createElement("input");

                                input.type = "file";
                                input.accept = "image/*";
                                input.onchange = (e: any) => {
                                  const file = e.target.files?.[0];

                                  if (file) handleImageUpload(file, "after");
                                };
                                input.click();
                              }}
                            >
                              <span className="mb-1 text-lg">⬆️</span>
                              <span className="font-semibold">
                                Upload after
                              </span>
                              <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                {getSupportedFormatsText()}
                              </span>
                            </button>
                          )}
                          {imageErrors.after && (
                            <p className="text-[11px] text-red-500">
                              {imageErrors.after}
                            </p>
                          )}
                          {(afterImagePreview || formData.after_image_url) && (
                            <div className="relative rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-700">
                              <img
                                alt="After preview"
                                className="w-full h-28 object-cover"
                                src={
                                  afterImagePreview || formData.after_image_url
                                }
                              />
                              <span className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-green-500 text-white">
                                After
                              </span>
                              <button
                                className="absolute top-1.5 right-1.5 bg-black/70 text-white rounded-full p-1 hover:bg-black/90 transition-colors"
                                type="button"
                                onClick={() => clearImage("after")}
                              >
                                ✕
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Side‑by‑side preview with slider */}
                    {(beforeImagePreview || formData.before_image_url) &&
                      (afterImagePreview || formData.after_image_url) && (
                        <div className="mt-4 space-y-3">
                          <div className="flex items-center justify-center text-[11px] text-gray-600 dark:text-gray-400">
                            <span>Live comparison preview</span>
                          </div>
                          <div className="relative w-full h-40 rounded-3xl overflow-hidden bg-gray-900">
                            <img
                              alt="After preview"
                              className="absolute inset-0 w-full h-full object-cover"
                              src={
                                afterImagePreview || formData.after_image_url
                              }
                            />
                            <div
                              className="absolute inset-0 overflow-hidden"
                              style={{
                                clipPath: `inset(0 ${100 - previewSliderPosition}% 0 0)`,
                              }}
                            >
                              <img
                                alt="Before preview"
                                className="w-full h-full object-cover"
                                src={
                                  beforeImagePreview ||
                                  formData.before_image_url
                                }
                              />
                            </div>
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-white/80 shadow-lg"
                              style={{
                                left: `${previewSliderPosition}%`,
                                transform: "translateX(-50%)",
                              }}
                            />
                            <span className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-red-500 text-white">
                              Before
                            </span>
                            <span className="absolute top-2 right-2 px-2 py-0.5 text-[11px] font-semibold rounded-full bg-green-500 text-white">
                              After
                            </span>
                          </div>
                          <input
                            className="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer"
                            max={100}
                            min={0}
                            type="range"
                            value={previewSliderPosition}
                            onChange={(e) =>
                              setPreviewSliderPosition(Number(e.target.value))
                            }
                          />
                        </div>
                      )}
                  </div>
                </div>

                {/* Form Actions — solid bg in dark mode (no white gradient strip) */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 mt-2 border-t border-gray-200 dark:border-gray-800 bg-gray-100/90 dark:bg-gray-950/90 dark:text-gray-100 rounded-3xl px-4 py-3">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200 cursor-pointer order-last sm:order-first">
                    <input
                      checked={formData.is_featured}
                      className="w-4 h-4 rounded border-gray-400 dark:border-gray-600 bg-white dark:bg-gray-800 text-brand-600 focus:ring-brand-500 shrink-0"
                      type="checkbox"
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          is_featured: e.target.checked,
                        }))
                      }
                    />
                    <span>Feature this transformation</span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                    <button
                      className="w-full sm:w-auto px-4 sm:px-6 py-2.5 bg-gray-200/90 dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                      onClick={() => {
                        setShowAddForm(false);
                        setEditingItem(null);
                        setFormData({ ...defaultItem });
                        setBeforeImage(null);
                        setAfterImage(null);
                        setFieldErrors({});
                        if (
                          beforeImagePreview &&
                          beforeImagePreview.startsWith("blob:")
                        ) {
                          URL.revokeObjectURL(beforeImagePreview);
                        }
                        if (
                          afterImagePreview &&
                          afterImagePreview.startsWith("blob:")
                        ) {
                          URL.revokeObjectURL(afterImagePreview);
                        }
                        setBeforeImagePreview("");
                        setUseCustomLocation(false);
                        setAfterImagePreview("");
                        setImageErrors({});
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className="w-full sm:w-auto px-4 sm:px-7 py-2.5 bg-egp-green hover:bg-egp-green-darker dark:bg-brand-600 text-white rounded-full transition-colors text-sm font-medium disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 justify-center shadow-brand-500/30"
                      disabled={isSubmitting}
                      type="button"
                      onClick={handleSave}
                    >
                      {isSubmitting
                        ? "Saving…"
                        : editingItem
                          ? "Update item"
                          : "Add item"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </>

      {/* Confirmation Modal */}
      <ConfirmationModal {...modalProps} />
    </div>
  );
}
