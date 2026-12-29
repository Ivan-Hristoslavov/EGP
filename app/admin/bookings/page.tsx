"use client";

import {
  Button,
  Card,
  CardBody,
  Chip,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  Spinner,
  Textarea,
} from "@heroui/react";
import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Calendar,
  Clock,
  Phone,
  Mail,
  Filter,
  Search,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  Table2,
  Grid3x3,
} from "lucide-react";

import { useCalendarTeam } from "@/app/admin/calendar/use-calendar-team";
import { PractitionerAvatar } from "@/components/admin/calendar/practitioner-avatar";
import { useToast } from "@/components/Toast";
import {
  colorForMember,
  getPractitionerBadge,
} from "@/lib/calendar-practitioners";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { AdminTruncatedText } from "@/components/admin/admin-truncated-text";
import { formLayout } from "@/config/design-system";

// Helper function to format time to HH:MM
const formatTime = (timeString: string) => {
  if (!timeString) return "N/A";
  // If time is already in HH:MM format, return as is
  if (timeString.match(/^\d{2}:\d{2}$/)) {
    return timeString;
  }
  // If time is in HH:MM:SS format, remove seconds
  if (timeString.match(/^\d{2}:\d{2}:\d{2}$/)) {
    return timeString.substring(0, 5);
  }
  // For other formats, try to parse and format
  try {
    const [hours, minutes] = timeString.split(":");

    return `${hours.padStart(2, "0")}:${minutes.padStart(2, "0")}`;
  } catch {
    return timeString;
  }
};

interface Booking {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  service: string;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  payment_status: "pending" | "paid" | "refunded";
  amount: number;
  team_member_id?: string | null;
  service_duration_minutes?: number | null;
  payment_type?: "full" | "deposit";
  total_amount?: number;
  amount_paid?: number;
  remaining_amount?: number;
  address?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

const getTodayDate = () => {
  const today = new Date();

  return today.toISOString().split("T")[0];
};

const getDate = (daysOffset: number) => {
  const date = new Date();

  date.setDate(date.getDate() + daysOffset);

  return date.toISOString().split("T")[0];
};

const DEFAULT_DATE_FILTER = "upcoming";

/** Today as YYYY-MM-DD in the browser's local time (booking dates are plain dates). */
const getLocalDateString = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
};

// Empty bookings array - will be populated from database

export default function BookingsPage() {
  const { showError } = useToast();
  const { members: teamMembers } = useCalendarTeam();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  // Open on upcoming bookings (soonest first) instead of the oldest ones
  const [dateFilter, setDateFilter] = useState<string>(DEFAULT_DATE_FILTER);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [bookingToDelete, setBookingToDelete] = useState<Booking | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    service: "",
    date: "",
    time: "",
    amount: "",
    payment_method: "card" as "cash" | "card" | "cash_and_card",
    cash_amount: "",
    card_amount: "",
    payment_type: "full" as "full" | "deposit",
    deposit_amount: "",
    address: "",
    notes: "",
    status: "pending",
    payment_status: "pending",
    team_member_id: "",
    service_duration_minutes: "60",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Customer lookup state
  const [customerSearchTerm, setCustomerSearchTerm] = useState("");
  const [customerSearchResults, setCustomerSearchResults] = useState<any[]>([]);
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [isSearchingCustomers, setIsSearchingCustomers] = useState(false);

  // Services for dropdown (with price for amount prefill)
  const [services, setServices] = useState<
    {
      id: string;
      name: string;
      price: number;
      discounted_price?: number | null;
    }[]
  >([]);

  // Payments for selected booking (view modal breakdown: cash vs card)
  const [bookingPayments, setBookingPayments] = useState<
    { payment_method: string; amount: number }[]
  >([]);

  // View mode: cards (default on mobile) or table
  const [viewMode, setViewMode] = useState<"table" | "cards">("cards");
  const isMdOrLarger = useMediaQuery();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [limit] = useState(10);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openDropdownId) {
        const target = event.target as Element;

        // Don't close if clicking on dropdown content
        if (!target.closest(".dropdown-content")) {
          setOpenDropdownId(null);
        }
      }

      // Close customer search dropdown
      if (showCustomerSearch) {
        const target = event.target as Element;

        if (!target.closest(".customer-search-container")) {
          setShowCustomerSearch(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openDropdownId, showCustomerSearch]);

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);

      // Load all bookings without filters - we'll filter on the frontend
      const response = await fetch("/api/bookings?page=1&limit=1000", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        const allBookings = data.bookings || [];

        setBookings(allBookings);
      } else {
        console.error("Failed to fetch bookings");
        setBookings([]);
      }
    } catch (error) {
      console.error("Error loading bookings:", error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []); // Remove all dependencies since we only load once

  // Load bookings on component mount
  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  // Load services when add/edit modal is open (for dropdown and price)
  useEffect(() => {
    if (showAddModal || showEditModal) {
      fetch("/api/services")
        .then((res) => (res.ok ? res.json() : { services: [] }))
        .then((data) => {
          const list = (data.services || []).map(
            (s: {
              id: string;
              name: string;
              price: number;
              discounted_price?: number | null;
            }) => ({
              id: s.id,
              name: s.name,
              price:
                typeof s.price === "number"
                  ? s.price
                  : parseFloat(String(s.price)) || 0,
              discounted_price:
                s.discounted_price != null
                  ? typeof s.discounted_price === "number"
                    ? s.discounted_price
                    : parseFloat(String(s.discounted_price))
                  : null,
            }),
          );

          setServices(list);
        })
        .catch(() => setServices([]));
    }
  }, [showAddModal, showEditModal]);

  const getStatusColor = (
    status: string,
  ): "success" | "warning" | "danger" | "default" | "primary" => {
    switch (status) {
      case "completed":
      case "confirmed":
        return "success";
      case "scheduled":
        return "primary";
      case "pending":
        return "warning";
      case "cancelled":
        return "danger";
      default:
        return "default";
    }
  };

  const getPaymentStatusColor = (
    status: string,
  ): "success" | "warning" | "danger" | "default" => {
    switch (status) {
      case "paid":
        return "success";
      case "pending":
        return "warning";
      case "refunded":
        return "danger";
      default:
        return "default";
    }
  };

  const getAmountColor = (status: string) => {
    switch (status) {
      case "paid":
        return "text-emerald-700 dark:text-emerald-300";
      case "pending":
        return "text-amber-700 dark:text-amber-300";
      case "refunded":
        return "text-red-700 dark:text-red-300";
      default:
        return "text-gray-600 dark:text-gray-300";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "confirmed":
        return <CheckCircle className="w-4 h-4" />;
      case "pending":
        return <AlertCircle className="w-4 h-4" />;
      case "cancelled":
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  // Client-side filtering
  const todayString = getLocalDateString();
  // Past/all lists read best newest-first; everything else soonest-first
  const newestFirst = dateFilter === "all" || dateFilter === "past";
  const filtersActive =
    searchTerm !== "" ||
    statusFilter !== "all" ||
    dateFilter !== DEFAULT_DATE_FILTER;

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setDateFilter(DEFAULT_DATE_FILTER);
  };

  const showAllBookings = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setDateFilter("all");
  };

  const allFilteredBookings = bookings.filter((booking) => {
    // Search filter
    const matchesSearch =
      !searchTerm ||
      booking.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (booking.customer_email &&
        booking.customer_email
          .toLowerCase()
          .includes(searchTerm.toLowerCase()));

    // Status filter
    const matchesStatus =
      statusFilter === "all" || booking.status === statusFilter;

    // Date filter
    let matchesDate = true;

    if (dateFilter && dateFilter !== "all") {
      const today = new Date();
      const bookingDate = new Date(booking.date);

      switch (dateFilter) {
        case "upcoming":
          matchesDate = booking.date.slice(0, 10) >= todayString;
          break;
        case "past":
          matchesDate = booking.date.slice(0, 10) < todayString;
          break;
        case "today":
          matchesDate = bookingDate.toDateString() === today.toDateString();
          break;
        case "tomorrow":
          const tomorrow = new Date(today);

          tomorrow.setDate(tomorrow.getDate() + 1);
          matchesDate = bookingDate.toDateString() === tomorrow.toDateString();
          break;
        case "this_week":
          const weekStart = new Date(today);

          weekStart.setDate(today.getDate() - today.getDay());
          const weekEnd = new Date(weekStart);

          weekEnd.setDate(weekStart.getDate() + 6);
          matchesDate = bookingDate >= weekStart && bookingDate <= weekEnd;
          break;
        case "next_week":
          const nextWeekStart = new Date(today);

          nextWeekStart.setDate(today.getDate() - today.getDay() + 7);
          const nextWeekEnd = new Date(nextWeekStart);

          nextWeekEnd.setDate(nextWeekStart.getDate() + 6);
          matchesDate =
            bookingDate >= nextWeekStart && bookingDate <= nextWeekEnd;
          break;
        case "this_month":
          matchesDate =
            bookingDate.getMonth() === today.getMonth() &&
            bookingDate.getFullYear() === today.getFullYear();
          break;
        case "next_month":
          const nextMonth = new Date(today);

          nextMonth.setMonth(today.getMonth() + 1);
          matchesDate =
            bookingDate.getMonth() === nextMonth.getMonth() &&
            bookingDate.getFullYear() === nextMonth.getFullYear();
          break;
      }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  allFilteredBookings.sort((a, b) => {
    const keyA = `${a.date.slice(0, 10)} ${formatTime(a.time)}`;
    const keyB = `${b.date.slice(0, 10)} ${formatTime(b.time)}`;

    return newestFirst ? keyB.localeCompare(keyA) : keyA.localeCompare(keyB);
  });

  // Calculate pagination for filtered results
  const totalFilteredCount = allFilteredBookings.length;
  const totalFilteredPages = Math.ceil(totalFilteredCount / limit);

  // Get current page of filtered results
  const startIndex = (currentPage - 1) * limit;
  const endIndex = startIndex + limit;
  const filteredBookings = allFilteredBookings.slice(startIndex, endIndex);

  // Always start from the first page when a filter or the search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, dateFilter]);

  // Update pagination state when filters change
  useEffect(() => {
    setTotalCount(totalFilteredCount);
    setTotalPages(totalFilteredPages);
    // Reset to page 1 when filters change
    if (currentPage > totalFilteredPages && totalFilteredPages > 0) {
      setCurrentPage(1);
    }
  }, [totalFilteredCount, totalFilteredPages, currentPage]);

  const handleStatusChange = async (bookingId: string, newStatus: string) => {
    try {
      // Update booking status via API
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        // Update local state
        setBookings(
          bookings.map((booking) =>
            booking.id === bookingId
              ? { ...booking, status: newStatus as any }
              : booking,
          ),
        );
      }
    } catch (error) {
      console.error("Error updating booking status:", error);
    }
  };

  const handleDeleteBooking = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/bookings?id=${bookingId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setBookings(bookings.filter((booking) => booking.id !== bookingId));
        setShowDeleteModal(false);
        setBookingToDelete(null);
      }
    } catch (error) {
      console.error("Error deleting booking:", error);
    }
  };

  // Phone and Email functions
  const handleCallCustomer = (phoneNumber: string) => {
    if (phoneNumber) {
      window.open(`tel:${phoneNumber}`, "_self");
    }
  };

  const handleEmailCustomer = (email: string) => {
    if (email) {
      window.open(`mailto:${email}`, "_self");
    }
  };

  // Customer lookup functions
  const searchCustomers = async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setCustomerSearchResults([]);

      return;
    }

    setIsSearchingCustomers(true);
    try {
      const response = await fetch(
        `/api/customers?search=${encodeURIComponent(searchTerm)}`,
      );

      if (response.ok) {
        const data = await response.json();

        setCustomerSearchResults(data.customers || []);
      }
    } catch (error) {
      console.error("Error searching customers:", error);
      setCustomerSearchResults([]);
    } finally {
      setIsSearchingCustomers(false);
    }
  };

  const handleCustomerSelect = (customer: any) => {
    setFormData((prev) => ({
      ...prev,
      customer_name: customer.first_name + " " + customer.last_name,
      customer_email: customer.email || "",
      customer_phone: customer.phone || "",
      address: customer.address || "",
    }));
    setShowCustomerSearch(false);
    setCustomerSearchTerm("");
    setCustomerSearchResults([]);
  };

  // Form handling functions
  const resetForm = () => {
    setFormData({
      customer_name: "",
      customer_email: "",
      customer_phone: "",
      service: "",
      date: "",
      time: "",
      amount: "",
      payment_method: "card",
      cash_amount: "",
      card_amount: "",
      payment_type: "full",
      deposit_amount: "",
      address: "",
      notes: "",
      status: "pending",
      payment_status: "pending",
      team_member_id: "",
      service_duration_minutes: "60",
    });
    setFormErrors({});
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.customer_name.trim()) {
      errors.customer_name = "Customer name is required";
    }

    if (!formData.service.trim()) {
      errors.service = "Service is required";
    }

    if (!formData.team_member_id) {
      errors.team_member_id = "Choose who does the treatment";
    }

    if (!formData.date) {
      errors.date = "Date is required";
    }

    if (!formData.time) {
      errors.time = "Time is required";
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      errors.amount = "Valid amount is required";
    }

    // Validate split amounts for cash+card
    if (formData.payment_method === "cash_and_card") {
      const total = parseFloat(formData.amount) || 0;
      const cashAmt = parseFloat(formData.cash_amount) || 0;
      const cardAmt = parseFloat(formData.card_amount) || 0;

      if (cashAmt <= 0) {
        errors.cash_amount = "Cash amount is required";
      }
      if (cardAmt <= 0) {
        errors.card_amount = "Card amount is required";
      }
      if (
        cashAmt > 0 &&
        cardAmt > 0 &&
        Math.abs(cashAmt + cardAmt - total) > 0.01
      ) {
        errors.cash_amount = `Cash + Card must equal £${total.toFixed(2)}`;
      }
    }

    if (
      formData.customer_email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customer_email)
    ) {
      errors.customer_email = "Please enter a valid email address";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const url = editingBooking
        ? `/api/bookings?id=${editingBooking.id}`
        : "/api/bookings";
      const method = editingBooking ? "PUT" : "POST";

      const totalAmount = parseFloat(formData.amount) || 0;
      const isDeposit = formData.payment_type === "deposit";
      const depositAmount = isDeposit
        ? parseFloat(formData.deposit_amount) || 0
        : totalAmount;

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          service_duration_minutes:
            parseInt(formData.service_duration_minutes, 10) || null,
          amount: isDeposit ? depositAmount : totalAmount,
          total_amount: totalAmount,
          amount_paid: depositAmount,
          remaining_amount: isDeposit
            ? Math.max(0, totalAmount - depositAmount)
            : 0,
          payment_type: formData.payment_type,
          payment_method: formData.payment_method,
        }),
      });

      if (response.ok) {
        const bookingResult = await response.json();
        const createdBooking = bookingResult.booking;

        // Create payment record(s) only for new bookings (not edits)
        if (!editingBooking && createdBooking) {
          const paymentDate = new Date().toISOString().split("T")[0];
          const paymentStatus =
            formData.payment_status === "paid" ? "paid" : "pending";

          try {
            if (formData.payment_method === "cash_and_card") {
              // Create two payment records: one for cash, one for card
              const cashAmt = parseFloat(formData.cash_amount) || 0;
              const cardAmt = parseFloat(formData.card_amount) || 0;

              await Promise.all([
                fetch("/api/payments", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    booking_id: createdBooking.id,
                    customer_id: createdBooking.customer_id || null,
                    amount: cashAmt,
                    payment_method: "cash",
                    payment_status: paymentStatus,
                    payment_date: paymentDate,
                    notes: `Cash portion of split payment for ${formData.service}`,
                  }),
                }),
                fetch("/api/payments", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    booking_id: createdBooking.id,
                    customer_id: createdBooking.customer_id || null,
                    amount: cardAmt,
                    payment_method: "card",
                    payment_status: paymentStatus,
                    payment_date: paymentDate,
                    notes: `Card portion of split payment for ${formData.service}`,
                  }),
                }),
              ]);
            } else {
              // Single payment record (cash or card)
              await fetch("/api/payments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  booking_id: createdBooking.id,
                  customer_id: createdBooking.customer_id || null,
                  amount: parseFloat(formData.amount),
                  payment_method: formData.payment_method,
                  payment_status: paymentStatus,
                  payment_date: paymentDate,
                  notes: `Payment for ${formData.service}`,
                }),
              });
            }
          } catch (paymentError) {
            console.error("Error creating payment record:", paymentError);
            // Don't fail booking creation if payment record fails
          }
        }

        // Refresh bookings list
        await loadBookings();

        // Close modal and reset form
        setShowAddModal(false);
        setShowEditModal(false);
        setEditingBooking(null);
        resetForm();
      } else {
        const errorData = await response.json();

        console.error("Error saving booking:", errorData);
        showError(
          "Booking not saved",
          errorData.error || errorData.message || "Failed to save booking",
        );
      }
    } catch (error) {
      console.error("Error saving booking:", error);
      showError("Booking not saved", "Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Load form data when editing
  useEffect(() => {
    if (editingBooking) {
      const eb = editingBooking as any;

      setFormData({
        customer_name: editingBooking.customer_name || "",
        customer_email: editingBooking.customer_email || "",
        customer_phone: editingBooking.customer_phone || "",
        service: editingBooking.service || "",
        date: editingBooking.date || "",
        time: editingBooking.time || "",
        amount: (eb.total_amount ?? editingBooking.amount)?.toString() || "",
        payment_method: eb.payment_method || "card",
        cash_amount: "",
        card_amount: "",
        payment_type: eb.payment_type || "full",
        deposit_amount: eb.amount_paid?.toString() || "",
        address: editingBooking.address || "",
        notes: editingBooking.notes || "",
        status: editingBooking.status || "pending",
        payment_status: editingBooking.payment_status || "pending",
        team_member_id: editingBooking.team_member_id || "",
        service_duration_minutes: editingBooking.service_duration_minutes
          ? String(editingBooking.service_duration_minutes)
          : "",
      });
    } else {
      resetForm();
    }
  }, [editingBooking]);

  // Load payment breakdown (cash / card) when viewing a booking
  useEffect(() => {
    if (!showViewModal || !selectedBooking?.id) {
      setBookingPayments([]);

      return;
    }
    fetch(`/api/payments?booking_id=${selectedBooking.id}`)
      .then((res) => (res.ok ? res.json() : { payments: [] }))
      .then((data) => {
        const list = (data.payments || []).map(
          (p: { payment_method: string; amount: number }) => ({
            payment_method: p.payment_method,
            amount:
              typeof p.amount === "number"
                ? p.amount
                : parseFloat(String(p.amount)) || 0,
          }),
        );

        setBookingPayments(list);
      })
      .catch(() => setBookingPayments([]));
  }, [showViewModal, selectedBooking?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="hidden md:flex bg-default-100 rounded-2xl p-1">
          <Button
            radius="full"
            className="min-w-0 min-h-[44px]"
            color={viewMode === "table" ? "primary" : "default"}
            size="sm"
            startContent={<Table2 className="w-4 h-4" />}
            variant={viewMode === "table" ? "solid" : "light"}
            onPress={() => setViewMode("table")}
          >
            Table
          </Button>
          <Button
            radius="full"
            className="min-w-0 min-h-[44px]"
            color={viewMode === "cards" ? "primary" : "default"}
            size="sm"
            startContent={<Grid3x3 className="w-4 h-4" />}
            variant={viewMode === "cards" ? "solid" : "light"}
            onPress={() => setViewMode("cards")}
          >
            Cards
          </Button>
        </div>
        <Button
          radius="full"
          className="min-h-[44px]"
          color="primary"
          startContent={<Plus className="w-4 h-4" />}
          onPress={() => setShowAddModal(true)}
        >
          New Booking
        </Button>
      </div>

      {/* Filters */}
      <Card shadow="none">
        <CardBody className="p-4">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
            <Input
              isClearable
              className="col-span-2 md:col-span-1"
              aria-label="Search bookings by name, service or email"
              placeholder="Search bookings..."
              startContent={<Search className="w-4 h-4 text-default-400" />}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClear={() => setSearchTerm("")}
            />
            <Select
              label="Status"
              placeholder="All Status"
              selectedKeys={statusFilter !== "all" ? [statusFilter] : []}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0] as string;

                setStatusFilter(selected || "all");
              }}
            >
              <SelectItem key="all">All Status</SelectItem>
              <SelectItem key="pending">Pending</SelectItem>
              <SelectItem key="confirmed">Confirmed</SelectItem>
              <SelectItem key="scheduled">Scheduled</SelectItem>
              <SelectItem key="completed">Completed</SelectItem>
              <SelectItem key="cancelled">Cancelled</SelectItem>
            </Select>
            <Select
              label="Date"
              placeholder="All Dates"
              selectedKeys={dateFilter !== "all" ? [dateFilter] : []}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0] as string;

                setDateFilter(selected || "all");
              }}
            >
              <SelectItem key="upcoming">Upcoming</SelectItem>
              <SelectItem key="today">Today</SelectItem>
              <SelectItem key="tomorrow">Tomorrow</SelectItem>
              <SelectItem key="this_week">This Week</SelectItem>
              <SelectItem key="next_week">Next Week</SelectItem>
              <SelectItem key="this_month">This Month</SelectItem>
              <SelectItem key="next_month">Next Month</SelectItem>
              <SelectItem key="past">Past</SelectItem>
              <SelectItem key="all">All Dates</SelectItem>
            </Select>
            <Button
              radius="full"
              className={`col-span-2 min-h-[44px] md:col-span-1 ${filtersActive ? "" : "max-md:hidden"}`}
              isDisabled={!filtersActive}
              startContent={<Filter className="w-4 h-4" />}
              variant="bordered"
              onPress={resetFilters}
            >
              Reset filters
            </Button>
          </div>
          <p
            aria-live="polite"
            className="mt-2 text-sm text-default-600"
            role="status"
          >
            {totalFilteredCount}{" "}
            {totalFilteredCount === 1 ? "booking" : "bookings"}
            {dateFilter === "upcoming" ? " from today onwards" : ""}
          </p>
        </CardBody>
      </Card>

      {/* Bookings */}
      <Card shadow="none">
        <CardBody className="p-0">
          {filteredBookings.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <Calendar className="w-12 h-12 text-default-300 mx-auto mb-4" />
              {bookings.length > 0 ? (
                <>
                  <h3 className="text-lg font-medium mb-2">
                    No bookings match these filters
                  </h3>
                  <p className="text-default-500 mb-4">
                    Try another date or status, or show every booking.
                  </p>
                  <Button
                    radius="full"
                    className="min-h-[44px]"
                    color="primary"
                    variant="flat"
                    onPress={showAllBookings}
                  >
                    Show all bookings
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-medium mb-2">
                    No bookings found
                  </h3>
                  <p className="text-default-500 mb-4">
                    Get started by creating your first booking.
                  </p>
                  <Button
                    radius="full"
                    color="primary"
                    startContent={<Plus className="w-4 h-4" />}
                    onPress={() => setShowAddModal(true)}
                  >
                    Create Booking
                  </Button>
                </>
              )}
            </div>
          ) : (
            <>
              {/* Card view - always on mobile, or when cards selected on desktop */}
              <div
                className={
                  (isMdOrLarger ? viewMode === "cards" : true)
                    ? "grid gap-2 p-2 sm:gap-3 sm:p-3 lg:grid-cols-2 2xl:grid-cols-3"
                    : "hidden"
                }
              >
                {filteredBookings.map((booking) => (
                  <Card
                    shadow="none"
                    key={booking.id}
                    className="overflow-visible bg-paper dark:bg-gray-700/60"
                  >
                    <CardBody className="space-y-1.5 p-3.5 sm:space-y-3 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h4 className="font-medium text-foreground truncate">
                            {booking.customer_name}
                          </h4>
                          {booking.customer_email && (
                            <a
                              className="text-sm text-default-600 flex items-center gap-1 mt-0.5 truncate"
                              href={`mailto:${booking.customer_email}`}
                            >
                              <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                              <span className="truncate">
                                {booking.customer_email}
                              </span>
                            </a>
                          )}
                          {booking.customer_phone && (
                            <a
                              className="text-sm text-default-600 flex items-center gap-1 mt-0.5 truncate"
                              href={`tel:${booking.customer_phone}`}
                            >
                              <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                              <span className="truncate">
                                {booking.customer_phone}
                              </span>
                            </a>
                          )}
                        </div>
                        <Dropdown>
                          <DropdownTrigger>
                            <Button
                              radius="full"
                              isIconOnly
                              className="min-h-[44px] min-w-[44px] flex-shrink-0"
                              size="md"
                              variant="light"
                            >
                              <svg
                                className="w-5 h-5"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                              </svg>
                            </Button>
                          </DropdownTrigger>
                          <DropdownMenu aria-label="Booking actions">
                            <DropdownItem
                              key="view"
                              startContent={<Eye className="w-4 h-4" />}
                              onPress={() => {
                                setSelectedBooking(booking);
                                setShowViewModal(true);
                              }}
                            >
                              View Details
                            </DropdownItem>
                            <DropdownItem
                              key="edit"
                              startContent={<Edit className="w-4 h-4" />}
                              onPress={() => {
                                setEditingBooking(booking);
                                setShowEditModal(true);
                              }}
                            >
                              Edit Booking
                            </DropdownItem>
                            <DropdownItem
                              key="delete"
                              color="danger"
                              startContent={<Trash2 className="w-4 h-4" />}
                              onPress={() => {
                                setBookingToDelete(booking);
                                setShowDeleteModal(true);
                              }}
                            >
                              Delete
                            </DropdownItem>
                          </DropdownMenu>
                        </Dropdown>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-foreground font-medium">
                        {booking.service}
                        {(() => {
                          const badge = getPractitionerBadge(
                            teamMembers,
                            booking.team_member_id,
                          );

                          return teamMembers.length > 0 ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-default-600">
                              {badge ? (
                                <PractitionerAvatar
                                  color={badge.color}
                                  imageUrl={badge.imageUrl}
                                  name={badge.name}
                                  size="xs"
                                />
                              ) : (
                                <PractitionerAvatar
                                  name="Unassigned"
                                  size="xs"
                                />
                              )}
                              {badge ? badge.name : "Unassigned"}
                            </span>
                          ) : null;
                        })()}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-default-600">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(booking.date).toLocaleDateString("en-GB")}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {formatTime(booking.time)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Chip
                          color={getStatusColor(booking.status)}
                          size="sm"
                          startContent={getStatusIcon(booking.status)}
                          variant="flat"
                        >
                          {booking.status}
                        </Chip>
                        <Chip
                          color={getPaymentStatusColor(booking.payment_status)}
                          size="sm"
                          variant="flat"
                        >
                          {booking.payment_status}
                        </Chip>
                        <span
                          className={`font-semibold ml-auto ${
                            booking.payment_status === "paid"
                              ? "text-success"
                              : booking.payment_status === "pending"
                                ? "text-warning"
                                : "text-danger"
                          }`}
                        >
                          {booking.payment_type === "deposit" &&
                          (booking.amount_paid != null ||
                            booking.remaining_amount != null)
                            ? `£${(booking.amount_paid ?? booking.amount).toFixed(2)} / £${(booking.remaining_amount ?? 0).toFixed(2)} due`
                            : `£${booking.amount}`}
                        </span>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>

              {/* Table view - desktop only when table selected */}
              <div
                className={
                  isMdOrLarger && viewMode === "table"
                    ? "w-full overflow-x-auto -mx-px"
                    : "hidden"
                }
              >
                <table className="w-full min-w-[640px] table-fixed">
                  <thead className="sticky top-0 z-10 bg-default-100 border-b border-divider">
                    <tr>
                      <th className="w-[22%] px-2 py-3 text-center text-xs font-semibold text-default-600 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="w-[18%] px-2 py-3 text-center text-xs font-semibold text-default-600 uppercase tracking-wider">
                        Service
                      </th>
                      <th className="w-[14%] px-2 py-3 text-center text-xs font-semibold text-default-600 uppercase tracking-wider">
                        Date & Time
                      </th>
                      <th className="w-[12%] px-2 py-3 text-center text-xs font-semibold text-default-600 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="w-[12%] px-2 py-3 text-center text-xs font-semibold text-default-600 uppercase tracking-wider">
                        Payment
                      </th>
                      <th className="w-[12%] px-2 py-3 text-center text-xs font-semibold text-default-600 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="w-[10%] px-2 py-3 text-center text-xs font-semibold text-default-600 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider">
                    {filteredBookings.map((booking) => (
                      <tr
                        key={booking.id}
                        className="hover:bg-default-50 transition-colors"
                      >
                        <td className="px-2 py-3 text-center">
                          <div className="flex flex-col items-center min-w-0">
                            <div className="text-sm font-medium text-foreground w-full min-w-0 flex justify-center px-0.5">
                              <AdminTruncatedText
                                className="block max-w-full text-center"
                                maxChars={22}
                                text={booking.customer_name}
                              />
                            </div>
                            <div className="text-xs text-default-500 truncate w-full text-center">
                              {booking.customer_email ? (
                                <button
                                  className="inline-flex items-center gap-1 hover:text-primary transition-colors max-w-full"
                                  title={booking.customer_email}
                                  onClick={() =>
                                    handleEmailCustomer(booking.customer_email)
                                  }
                                >
                                  <Mail className="w-3 h-3 flex-shrink-0 text-primary" />
                                  <span className="truncate">
                                    {booking.customer_email}
                                  </span>
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-default-400">
                                  <Mail className="w-3 h-3 flex-shrink-0" /> N/A
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-default-500 truncate w-full text-center">
                              {booking.customer_phone ? (
                                <button
                                  className="inline-flex items-center gap-1 hover:text-success transition-colors max-w-full"
                                  title={booking.customer_phone}
                                  onClick={() =>
                                    handleCallCustomer(booking.customer_phone)
                                  }
                                >
                                  <Phone className="w-3 h-3 flex-shrink-0 text-success" />
                                  <span className="truncate">
                                    {booking.customer_phone}
                                  </span>
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-default-400">
                                  <Phone className="w-3 h-3 flex-shrink-0" />{" "}
                                  N/A
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-3 text-center">
                          <div className="mx-auto max-w-[10rem] min-w-0 text-sm text-foreground sm:max-w-[12rem]">
                            <AdminTruncatedText
                              className="block text-center"
                              maxChars={24}
                              text={booking.service}
                            />
                          </div>
                        </td>
                        <td className="px-2 py-3 text-center">
                          <div className="flex flex-col items-center">
                            <div className="text-sm text-foreground flex items-center gap-1">
                              <Calendar className="w-3 h-3 flex-shrink-0" />
                              <span className="whitespace-nowrap">
                                {new Date(booking.date).toLocaleDateString(
                                  "en-GB",
                                )}
                              </span>
                            </div>
                            <div className="text-xs text-default-500 flex items-center gap-1">
                              <Clock className="w-3 h-3 flex-shrink-0" />
                              {formatTime(booking.time)}
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-3 text-center">
                          <Chip
                            color={getStatusColor(booking.status)}
                            size="sm"
                            startContent={getStatusIcon(booking.status)}
                            variant="flat"
                          >
                            {booking.status}
                          </Chip>
                        </td>
                        <td className="px-2 py-3 text-center">
                          <Chip
                            color={getPaymentStatusColor(
                              booking.payment_status,
                            )}
                            size="sm"
                            variant="flat"
                          >
                            {booking.payment_status}
                          </Chip>
                        </td>
                        <td className="px-2 py-3 text-center text-sm">
                          <span
                            className={`font-semibold ${
                              booking.payment_status === "paid"
                                ? "text-success"
                                : booking.payment_status === "pending"
                                  ? "text-warning"
                                  : "text-danger"
                            }`}
                          >
                            {booking.payment_type === "deposit" &&
                            (booking.amount_paid != null ||
                              booking.remaining_amount != null) ? (
                              <>
                                £
                                {(
                                  booking.amount_paid ?? booking.amount
                                ).toFixed(2)}
                                <br />
                                <span className="text-xs font-normal">
                                  £{(booking.remaining_amount ?? 0).toFixed(2)}{" "}
                                  due
                                </span>
                              </>
                            ) : (
                              <>£{booking.amount}</>
                            )}
                          </span>
                        </td>
                        <td className="px-2 py-3 text-center">
                          <Dropdown>
                            <DropdownTrigger>
                              <Button
                                radius="full"
                                isIconOnly
                                className="min-h-[44px] min-w-[44px]"
                                size="md"
                                variant="light"
                              >
                                <svg
                                  className="w-5 h-5"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                </svg>
                              </Button>
                            </DropdownTrigger>
                            <DropdownMenu aria-label="Booking actions">
                              <DropdownItem
                                key="view"
                                startContent={<Eye className="w-4 h-4" />}
                                onPress={() => {
                                  setSelectedBooking(booking);
                                  setShowViewModal(true);
                                }}
                              >
                                View Details
                              </DropdownItem>
                              <DropdownItem
                                key="edit"
                                startContent={<Edit className="w-4 h-4" />}
                                onPress={() => {
                                  setEditingBooking(booking);
                                  setShowEditModal(true);
                                }}
                              >
                                Edit Booking
                              </DropdownItem>
                              <DropdownItem
                                key="delete"
                                color="danger"
                                startContent={<Trash2 className="w-4 h-4" />}
                                onPress={() => {
                                  setBookingToDelete(booking);
                                  setShowDeleteModal(true);
                                }}
                              >
                                Delete Booking
                              </DropdownItem>
                            </DropdownMenu>
                          </Dropdown>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardBody>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            Showing {(currentPage - 1) * limit + 1} to{" "}
            {Math.min(currentPage * limit, totalCount)} of {totalCount} results
          </div>
          <div className="flex items-center gap-2">
            <button
              className="min-h-[44px] min-w-[44px] px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-full text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`min-h-[44px] min-w-[44px] px-3 py-2 border rounded-full text-sm ${
                  currentPage === page
                    ? "bg-brand-600 text-white border-brand-600"
                    : "border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                }`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button
              className="min-h-[44px] min-w-[44px] px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-full text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        size="md"
        onClose={() => {
          setShowDeleteModal(false);
          setBookingToDelete(null);
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex items-center gap-3">
                <div className="p-2 bg-danger-100 dark:bg-danger-100 rounded-full">
                  <Trash2 className="w-6 h-6 text-danger-600 dark:text-danger-600" />
                </div>
                <h3 className="text-lg font-medium">Delete Booking</h3>
              </ModalHeader>
              <ModalBody>
                <p className="text-default-600">
                  Are you sure you want to delete the booking for{" "}
                  <strong>{bookingToDelete?.customer_name}</strong>? This action
                  cannot be undone.
                </p>
              </ModalBody>
              <ModalFooter>
                <Button radius="full" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button
                  radius="full"
                  color="danger"
                  onPress={() => {
                    if (bookingToDelete) {
                      handleDeleteBooking(bookingToDelete.id);
                      onClose();
                    }
                  }}
                >
                  Delete
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Add/Edit Booking Modal */}
      <Modal
        classNames={{
          base: "max-w-[95vw] sm:max-w-2xl max-h-[95vh] mx-2 sm:mx-4",
          wrapper: "items-start sm:items-center pt-4 sm:pt-0",
        }}
        isOpen={showAddModal || showEditModal}
        scrollBehavior="inside"
        size="2xl"
        onClose={() => {
          setShowAddModal(false);
          setShowEditModal(false);
          setEditingBooking(null);
          resetForm();
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-0 shrink-0">
                <h3 className="text-lg sm:text-xl font-light tracking-[-0.02em]">
                  {editingBooking ? "Edit Booking" : "Add New Booking"}
                </h3>
              </ModalHeader>
              <ModalBody
                className={`${formLayout.modalBody} overflow-y-auto max-h-[min(70vh,500px)] sm:max-h-[min(75vh,600px)]`}
              >
                <form className={formLayout.sectionGap} onSubmit={handleSubmit}>
                  {/* Customer Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2 relative customer-search-container">
                      <Input
                        isClearable
                        isRequired
                        errorMessage={formErrors.customer_name}
                        isInvalid={!!formErrors.customer_name}
                        label="Customer Name"
                        name="customer_name"
                        placeholder="Enter customer name or search..."
                        startContent={
                          <Search className="w-4 h-4 text-default-400" />
                        }
                        value={formData.customer_name}
                        onChange={(e) => {
                          handleInputChange(e);
                          setCustomerSearchTerm(e.target.value);
                          if (e.target.value.length > 2) {
                            searchCustomers(e.target.value);
                            setShowCustomerSearch(true);
                          } else {
                            setShowCustomerSearch(false);
                            setCustomerSearchResults([]);
                          }
                        }}
                      />
                      {/* Customer Search Results */}
                      {showCustomerSearch &&
                        (customerSearchResults.length > 0 ||
                          isSearchingCustomers) && (
                          <Card className="absolute z-[9999] w-full mt-1 max-h-60 overflow-y-auto shadow-lg border border-default-200 bg-content1">
                            <CardBody className="p-0 bg-content1">
                              {isSearchingCustomers ? (
                                <div className="p-3 text-center">
                                  <Spinner size="sm" />
                                  <span className="ml-2 text-sm">
                                    Searching...
                                  </span>
                                </div>
                              ) : customerSearchResults.length > 0 ? (
                                customerSearchResults.map((customer) => (
                                  <Button
                                    radius="full"
                                    key={customer.id}
                                    className="w-full justify-start"
                                    variant="light"
                                    onPress={() =>
                                      handleCustomerSelect(customer)
                                    }
                                  >
                                    <div className="text-left">
                                      <div className="font-medium">
                                        {customer.first_name}{" "}
                                        {customer.last_name}
                                      </div>
                                      <div className="text-xs text-default-500">
                                        {customer.email} • {customer.phone}
                                      </div>
                                    </div>
                                  </Button>
                                ))
                              ) : (
                                <div className="p-3 text-center text-default-500 text-sm">
                                  No customers found
                                </div>
                              )}
                            </CardBody>
                          </Card>
                        )}
                    </div>

                    <Input
                      isClearable
                      errorMessage={formErrors.customer_email}
                      isInvalid={!!formErrors.customer_email}
                      label="Email"
                      name="customer_email"
                      placeholder="customer@email.com"
                      type="email"
                      value={formData.customer_email}
                      onChange={handleInputChange}
                    />

                    <Input
                      isClearable
                      label="Phone"
                      name="customer_phone"
                      placeholder="07944 24 20 79"
                      type="tel"
                      value={formData.customer_phone}
                      onChange={handleInputChange}
                    />

                    <Select
                      isRequired
                      errorMessage={formErrors.service}
                      isInvalid={!!formErrors.service}
                      label="Service"
                      name="service"
                      placeholder="Select a service"
                      selectedKeys={formData.service ? [formData.service] : []}
                      onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0] as string;

                        if (!selected) {
                          setFormData((prev) => ({
                            ...prev,
                            service: "",
                            amount: "",
                          }));

                          return;
                        }
                        const svc = services.find((s) => s.name === selected);
                        const displayAmount = svc
                          ? (svc.discounted_price != null &&
                            svc.discounted_price > 0
                              ? svc.discounted_price
                              : svc.price
                            ).toFixed(2)
                          : "";

                        setFormData((prev) => ({
                          ...prev,
                          service: selected,
                          amount: displayAmount,
                        }));
                      }}
                    >
                      <>
                        {services.map((svc) => (
                          <SelectItem key={svc.name} textValue={svc.name}>
                            {svc.name} — £
                            {(svc.discounted_price != null &&
                            svc.discounted_price > 0
                              ? svc.discounted_price
                              : svc.price
                            ).toFixed(2)}
                          </SelectItem>
                        ))}
                      </>
                    </Select>
                  </div>

                  {/* Practitioner and duration */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      isRequired
                      errorMessage={formErrors.team_member_id}
                      isInvalid={!!formErrors.team_member_id}
                      label="Practitioner"
                      placeholder="Who does the treatment?"
                      selectedKeys={
                        formData.team_member_id ? [formData.team_member_id] : []
                      }
                      onSelectionChange={(keys) => {
                        const id = Array.from(keys)[0] as string;

                        setFormData((prev) => ({
                          ...prev,
                          team_member_id: id || "",
                        }));
                      }}
                    >
                      {teamMembers.map((member) => (
                        <SelectItem
                          key={member.id}
                          startContent={
                            <PractitionerAvatar
                              color={colorForMember(teamMembers, member.id)}
                              imageUrl={member.image_url}
                              name={member.name}
                              size="xs"
                            />
                          }
                          textValue={member.name}
                        >
                          {member.name}
                        </SelectItem>
                      ))}
                    </Select>
                    <Input
                      label="Duration (minutes)"
                      min={15}
                      name="service_duration_minutes"
                      step={15}
                      type="number"
                      value={formData.service_duration_minutes}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Date and Time */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      isRequired
                      errorMessage={formErrors.date}
                      isInvalid={!!formErrors.date}
                      label="Date"
                      name="date"
                      type="date"
                      value={formData.date}
                      onChange={handleInputChange}
                    />

                    <Input
                      isRequired
                      errorMessage={formErrors.time}
                      isInvalid={!!formErrors.time}
                      label="Time"
                      name="time"
                      type="time"
                      value={formData.time}
                      onChange={handleInputChange}
                    />
                  </div>

                  {/* Amount, Payment Method and Status */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      isRequired
                      errorMessage={formErrors.amount}
                      isInvalid={!!formErrors.amount}
                      label="Amount (£)"
                      min="0"
                      name="amount"
                      placeholder="0.00"
                      step="0.01"
                      type="number"
                      value={formData.amount}
                      onChange={(e) => {
                        handleInputChange(e);
                        // If cash+card, reset split when total changes
                        if (formData.payment_method === "cash_and_card") {
                          setFormData((prev) => ({
                            ...prev,
                            amount: e.target.value,
                            cash_amount: "",
                            card_amount: "",
                          }));
                        }
                      }}
                    />

                    <Select
                      label="Payment Method"
                      selectedKeys={[formData.payment_method]}
                      onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0] as string;

                        setFormData((prev) => ({
                          ...prev,
                          payment_method: selected as
                            | "cash"
                            | "card"
                            | "cash_and_card",
                          cash_amount: "",
                          card_amount: "",
                        }));
                      }}
                    >
                      <>
                        <SelectItem key="card">Card</SelectItem>
                        <SelectItem key="cash">Cash</SelectItem>
                        <SelectItem key="cash_and_card">Cash + Card</SelectItem>
                      </>
                    </Select>
                  </div>

                  {/* Split amounts for Cash + Card */}
                  {formData.payment_method === "cash_and_card" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        isRequired
                        errorMessage={formErrors.cash_amount}
                        isInvalid={!!formErrors.cash_amount}
                        label="Cash Amount (£)"
                        max={formData.amount || undefined}
                        min="0"
                        name="cash_amount"
                        placeholder="0.00"
                        step="0.01"
                        type="number"
                        value={formData.cash_amount}
                        onChange={(e) => {
                          const cashVal = e.target.value;
                          const total = parseFloat(formData.amount) || 0;
                          const cashNum = parseFloat(cashVal) || 0;
                          const cardNum = Math.max(
                            0,
                            Math.round((total - cashNum) * 100) / 100,
                          );

                          setFormData((prev) => ({
                            ...prev,
                            cash_amount: cashVal,
                            card_amount:
                              cashNum > 0 && total > 0
                                ? cardNum.toFixed(2)
                                : "",
                          }));
                        }}
                      />
                      <Input
                        isRequired
                        errorMessage={formErrors.card_amount}
                        isInvalid={!!formErrors.card_amount}
                        label="Card Amount (£)"
                        max={formData.amount || undefined}
                        min="0"
                        name="card_amount"
                        placeholder="0.00"
                        step="0.01"
                        type="number"
                        value={formData.card_amount}
                        onChange={(e) => {
                          const cardVal = e.target.value;
                          const total = parseFloat(formData.amount) || 0;
                          const cardNum = parseFloat(cardVal) || 0;
                          const cashNum = Math.max(
                            0,
                            Math.round((total - cardNum) * 100) / 100,
                          );

                          setFormData((prev) => ({
                            ...prev,
                            card_amount: cardVal,
                            cash_amount:
                              cardNum > 0 && total > 0
                                ? cashNum.toFixed(2)
                                : "",
                          }));
                        }}
                      />
                    </div>
                  )}

                  {/* Deposit toggle */}
                  <div className="flex items-center gap-3 p-3 bg-default-50 rounded-2xl border border-divider">
                    <input
                      checked={formData.payment_type === "deposit"}
                      className="w-4 h-4 text-primary rounded border-default-300 focus:ring-primary"
                      id="booking-deposit-toggle"
                      type="checkbox"
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          payment_type: e.target.checked ? "deposit" : "full",
                          deposit_amount: "",
                        }));
                      }}
                    />
                    <label
                      className="text-sm font-medium text-foreground cursor-pointer"
                      htmlFor="booking-deposit-toggle"
                    >
                      Deposit payment (partial payment now, rest later)
                    </label>
                  </div>

                  {formData.payment_type === "deposit" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        isRequired
                        label="Deposit Amount (£)"
                        max={formData.amount || undefined}
                        min="0"
                        placeholder="0.00"
                        step="0.01"
                        type="number"
                        value={formData.deposit_amount}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            deposit_amount: e.target.value,
                          }))
                        }
                      />
                      <div className="flex items-center px-3 text-sm text-default-500">
                        Remaining: £
                        {Math.max(
                          0,
                          (parseFloat(formData.amount) || 0) -
                            (parseFloat(formData.deposit_amount) || 0),
                        ).toFixed(2)}
                      </div>
                    </div>
                  )}

                  {/* Status */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      label="Status"
                      selectedKeys={[formData.status]}
                      onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0] as string;

                        handleInputChange({
                          target: { name: "status", value: selected },
                        } as any);
                      }}
                    >
                      <>
                        <SelectItem key="pending">Pending</SelectItem>
                        <SelectItem key="confirmed">Confirmed</SelectItem>
                        <SelectItem key="scheduled">Scheduled</SelectItem>
                        <SelectItem key="completed">Completed</SelectItem>
                        <SelectItem key="cancelled">Cancelled</SelectItem>
                      </>
                    </Select>

                    <Select
                      label="Payment Status"
                      selectedKeys={[formData.payment_status]}
                      onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0] as string;

                        handleInputChange({
                          target: { name: "payment_status", value: selected },
                        } as any);
                      }}
                    >
                      <>
                        <SelectItem key="pending">Pending</SelectItem>
                        <SelectItem key="paid">Paid</SelectItem>
                        <SelectItem key="refunded">Refunded</SelectItem>
                      </>
                    </Select>
                  </div>

                  {/* Address */}
                  <Textarea
                    label="Address"
                    minRows={3}
                    name="address"
                    placeholder="Enter service address"
                    value={formData.address}
                    onChange={handleInputChange}
                  />

                  {/* Notes */}
                  <Textarea
                    label="Notes"
                    minRows={3}
                    name="notes"
                    placeholder="Enter any additional notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                  />
                </form>
              </ModalBody>
              <ModalFooter className="px-4 sm:px-6 pb-4 sm:pb-6 pt-4 gap-2 flex-col-reverse sm:flex-row">
                <Button
                  radius="full"
                  variant="light"
                  onPress={() => {
                    onClose();
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  radius="full"
                  color="primary"
                  isLoading={isSubmitting}
                  onPress={() => {
                    handleSubmit();
                  }}
                >
                  {editingBooking ? "Update Booking" : "Create Booking"}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* View Booking Modal */}
      <Modal
        classNames={{
          base: "max-w-[95vw] sm:max-w-2xl max-h-[95vh] mx-2 sm:mx-4",
          wrapper: "items-start sm:items-center pt-4 sm:pt-0",
        }}
        isOpen={showViewModal}
        scrollBehavior="inside"
        size="2xl"
        onClose={() => {
          setShowViewModal(false);
          setSelectedBooking(null);
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="shrink-0">
                <h3 className="text-xl font-light tracking-[-0.02em]">
                  Booking Details
                </h3>
              </ModalHeader>
              <ModalBody className="overflow-y-auto max-h-[min(70vh,500px)] sm:max-h-[min(75vh,600px)]">
                {selectedBooking && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-default-500">
                        Customer Name
                      </label>
                      <p className="text-base font-semibold">
                        {selectedBooking.customer_name}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-default-500">
                        Email
                      </label>
                      <p className="text-base">
                        {selectedBooking.customer_email || "N/A"}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-default-500">
                        Phone
                      </label>
                      <p className="text-base">
                        {selectedBooking.customer_phone || "N/A"}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-default-500">
                        Service
                      </label>
                      <p className="text-base font-semibold">
                        {selectedBooking.service}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-default-500">
                        Date & Time
                      </label>
                      <p className="text-base">
                        {new Date(selectedBooking.date).toLocaleDateString(
                          "en-GB",
                        )}{" "}
                        at {formatTime(selectedBooking.time)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-default-500 mb-2 block">
                        Status
                      </label>
                      <Chip
                        color={getStatusColor(selectedBooking.status)}
                        startContent={getStatusIcon(selectedBooking.status)}
                        variant="flat"
                      >
                        {selectedBooking.status}
                      </Chip>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-default-500 mb-2 block">
                        Payment Status
                      </label>
                      <Chip
                        color={getPaymentStatusColor(
                          selectedBooking.payment_status,
                        )}
                        variant="flat"
                      >
                        {selectedBooking.payment_status}
                      </Chip>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-default-500 mb-2 block">
                        Amount
                      </label>
                      {selectedBooking.payment_type === "deposit" &&
                      (selectedBooking.amount_paid != null ||
                        selectedBooking.remaining_amount != null) ? (
                        <div className="space-y-1">
                          <p
                            className={`text-xl font-bold ${
                              selectedBooking.payment_status === "paid"
                                ? "text-success"
                                : selectedBooking.payment_status === "pending"
                                  ? "text-warning"
                                  : "text-danger"
                            }`}
                          >
                            £
                            {(
                              selectedBooking.amount_paid ??
                              selectedBooking.amount
                            ).toFixed(2)}{" "}
                            deposit paid
                          </p>
                          <p className="text-base text-default-600">
                            £
                            {(selectedBooking.remaining_amount ?? 0).toFixed(2)}{" "}
                            due on arrival
                          </p>
                        </div>
                      ) : (
                        <>
                          <p
                            className={`text-2xl font-light tracking-[-0.02em] ${
                              selectedBooking.payment_status === "paid"
                                ? "text-success"
                                : selectedBooking.payment_status === "pending"
                                  ? "text-warning"
                                  : "text-danger"
                            }`}
                          >
                            £
                            {typeof selectedBooking.amount === "number"
                              ? selectedBooking.amount.toFixed(2)
                              : selectedBooking.amount}
                          </p>
                          {bookingPayments.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-3 text-sm text-default-600">
                              {bookingPayments.some(
                                (p) => p.payment_method === "cash",
                              ) && (
                                <span>
                                  Cash: £
                                  {bookingPayments
                                    .filter((p) => p.payment_method === "cash")
                                    .reduce((s, p) => s + p.amount, 0)
                                    .toFixed(2)}
                                </span>
                              )}
                              {bookingPayments.some(
                                (p) => p.payment_method === "card",
                              ) && (
                                <span>
                                  Card: £
                                  {bookingPayments
                                    .filter((p) => p.payment_method === "card")
                                    .reduce((s, p) => s + p.amount, 0)
                                    .toFixed(2)}
                                </span>
                              )}
                              {bookingPayments.filter(
                                (p) =>
                                  p.payment_method !== "cash" &&
                                  p.payment_method !== "card",
                              ).length > 0 &&
                                bookingPayments
                                  .filter(
                                    (p) =>
                                      p.payment_method !== "cash" &&
                                      p.payment_method !== "card",
                                  )
                                  .map((p) => (
                                    <span key={p.payment_method}>
                                      {p.payment_method.replace("_", " ")}: £
                                      {p.amount.toFixed(2)}
                                    </span>
                                  ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    {selectedBooking.address && (
                      <div>
                        <label className="text-sm font-medium text-default-500">
                          Address
                        </label>
                        <p className="text-base">{selectedBooking.address}</p>
                      </div>
                    )}
                    {selectedBooking.notes && (
                      <div>
                        <label className="text-sm font-medium text-default-500">
                          Notes
                        </label>
                        <p className="text-base">{selectedBooking.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button radius="full" variant="light" onPress={onClose}>
                  Close
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
