
import { useEffect, useMemo, useState } from "react";
import {
  TicketPercent,
  Tags,
  CheckCircle,
  Clock,
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  CalendarDays,
  Users,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

const initialForm = {
  code: "",
  discountType: "Percentage",
  discountValue: "",
  minOrderAmount: "0",
  maxDiscount: "",
  expiryDate: "",
  usageLimit: "",
  isActive: true,
};

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchCoupons = async () => {
    try {
      setLoading(true);

      const response = await api.get("/coupons");
      setCoupons(response.data.coupons || []);
    } catch (error) {
      console.error("Coupon fetch error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to load coupons",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1D4933",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const isExpired = (coupon) => {
    return new Date(coupon.expiryDate) < new Date();
  };

  const isExhausted = (coupon) => {
    return (
      coupon.usageLimit !== null &&
      coupon.usageLimit !== undefined &&
      coupon.usedCount >= coupon.usageLimit
    );
  };

  const getStatus = (coupon) => {
    if (!coupon.isActive) {
      return {
        label: "Inactive",
        className: "bg-gray-100 text-gray-600",
      };
    }

    if (isExpired(coupon)) {
      return {
        label: "Expired",
        className: "bg-red-50 text-red-600",
      };
    }

    if (isExhausted(coupon)) {
      return {
        label: "Limit Reached",
        className: "bg-amber-50 text-amber-700",
      };
    }

    return {
      label: "Active",
      className: "bg-green-50 text-green-700",
    };
  };

  const stats = useMemo(() => {
    return {
      total: coupons.length,
      active: coupons.filter(
        (coupon) =>
          coupon.isActive &&
          !isExpired(coupon) &&
          !isExhausted(coupon)
      ).length,
      expired: coupons.filter(
        (coupon) => isExpired(coupon)
      ).length,
      used: coupons.filter(
        (coupon) => isExhausted(coupon)
      ).length,
    };
  }, [coupons]);

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch = (coupon.code || "")
        .toLowerCase()
        .includes(searchText);

      let matchesFilter = true;

      if (activeFilter === "active") {
        matchesFilter =
          coupon.isActive &&
          !isExpired(coupon) &&
          !isExhausted(coupon);
      } else if (activeFilter === "expired") {
        matchesFilter = isExpired(coupon);
      } else if (activeFilter === "used") {
        matchesFilter = isExhausted(coupon);
      } else if (activeFilter === "inactive") {
        matchesFilter = !coupon.isActive;
      }

      return matchesSearch && matchesFilter;
    });
  }, [coupons, search, activeFilter]);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN");
  };

  const openCreateModal = () => {
    setEditingCoupon(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEditModal = (coupon) => {
    setEditingCoupon(coupon);

    setForm({
      code: coupon.code || "",
      discountType: coupon.discountType || "Percentage",
      discountValue: coupon.discountValue ?? "",
      minOrderAmount: coupon.minOrderAmount ?? 0,
      maxDiscount: coupon.maxDiscount ?? "",
      expiryDate: coupon.expiryDate
        ? new Date(coupon.expiryDate).toISOString().slice(0, 10)
        : "",
      usageLimit: coupon.usageLimit ?? "",
      isActive: coupon.isActive ?? true,
    });

    setShowModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.code.trim()) {
      Swal.fire("Invalid Code", "Please enter a coupon code.", "warning");
      return;
    }

    if (
      !Number.isFinite(Number(form.discountValue)) ||
      Number(form.discountValue) <= 0
    ) {
      Swal.fire(
        "Invalid Discount",
        "Discount value must be greater than zero.",
        "warning"
      );
      return;
    }

    if (
      form.discountType === "Percentage" &&
      Number(form.discountValue) > 100
    ) {
      Swal.fire(
        "Invalid Discount",
        "Percentage discount cannot exceed 100%.",
        "warning"
      );
      return;
    }

    if (!form.expiryDate || new Date(form.expiryDate) <= new Date()) {
      Swal.fire(
        "Invalid Expiry Date",
        "Please select a future expiry date.",
        "warning"
      );
      return;
    }

    const payload = {
      code: form.code.trim().toUpperCase(),
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minOrderAmount: Number(form.minOrderAmount || 0),
      maxDiscount:
        form.maxDiscount === "" ? null : Number(form.maxDiscount),
      expiryDate: form.expiryDate,
      usageLimit:
        form.usageLimit === "" ? null : Number(form.usageLimit),
      isActive: form.isActive,
    };

    if (
      payload.minOrderAmount < 0 ||
      (payload.maxDiscount !== null && payload.maxDiscount < 0) ||
      (payload.usageLimit !== null && payload.usageLimit < 1)
    ) {
      Swal.fire(
        "Invalid Details",
        "Please check the minimum order, maximum discount and usage limit.",
        "warning"
      );
      return;
    }

    if (
      editingCoupon &&
      payload.usageLimit !== null &&
      payload.usageLimit < (editingCoupon.usedCount || 0)
    ) {
      Swal.fire(
        "Invalid Usage Limit",
        "Usage limit cannot be lower than the number of times this coupon has already been used.",
        "warning"
      );
      return;
    }

    try {
      setSaving(true);

      let response;

      if (editingCoupon) {
        response = await api.put(
          `/coupons/${editingCoupon._id}`,
          payload
        );
      } else {
        response = await api.post("/coupons", payload);
      }

      setShowModal(false);
      await fetchCoupons();

      Swal.fire({
        icon: "success",
        title: editingCoupon ? "Coupon Updated!" : "Coupon Created!",
        text: response.data.message || "Operation successful.",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Operation Failed",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1D4933",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (coupon) => {
    const result = await Swal.fire({
      title: "Delete Coupon?",
      text: `Are you sure you want to delete ${coupon.code}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#DC2626",
      cancelButtonColor: "#6B7280",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/coupons/${coupon._id}`);

      await fetchCoupons();

      Swal.fire({
        icon: "success",
        title: "Coupon Deleted!",
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1D4933",
      });
    }
  };

  const toggleCouponStatus = async (coupon) => {
    try {
      const response = await api.put(`/coupons/${coupon._id}`, {
        isActive: !coupon.isActive,
      });

      await fetchCoupons();

      Swal.fire({
        icon: "success",
        title: "Status Updated",
        text: response.data.message || "Coupon status updated.",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1D4933",
      });
    }
  };

  const cards = [
    {
      title: "Total Coupons",
      value: stats.total,
      icon: Tags,
      color: "bg-blue-50 text-blue-600",
      key: "all",
    },
    {
      title: "Active Coupons",
      value: stats.active,
      icon: CheckCircle,
      color: "bg-green-50 text-green-700",
      key: "active",
    },
    {
      title: "Expired Coupons",
      value: stats.expired,
      icon: Clock,
      color: "bg-red-50 text-red-600",
      key: "expired",
    },
    {
      title: "Usage Limit Reached",
      value: stats.used,
      icon: Users,
      color: "bg-amber-50 text-amber-600",
      key: "used",
    },
  ];

  return (
    <div className="min-h-screen space-y-6 pb-8">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-[#66806B]">
            Offers and promotions
          </p>

          <h1 className="text-2xl font-bold text-[#1D4933] md:text-3xl">
            Coupon Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Create, manage and track your store discount coupons.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchCoupons}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#D9E3D6] bg-white px-3 text-sm font-medium text-[#1D4933] transition hover:bg-green-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#1D4933] px-4 text-sm font-medium text-white transition hover:bg-[#285D40]"
          >
            <Plus size={17} />
            Add Coupon
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <button
              key={card.key}
              onClick={() => setActiveFilter(card.key)}
              className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                activeFilter === card.key
                  ? "border-[#4F984D] ring-2 ring-[#4F984D]/15"
                  : "border-[#E8E9DF]"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-[#1D4933]">
                    {loading ? "..." : card.value.toLocaleString("en-IN")}
                  </h2>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* COUPON TABLE */}
      <div className="overflow-hidden rounded-2xl border border-[#E7E8DD] bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#1D4933]">
              All Coupons
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage your discount codes and promotional offers.
            </p>
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search coupon code..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#4F984D] focus:ring-2 focus:ring-[#4F984D]/10"
            />
          </div>
        </div>

        {/* FILTER TABS */}
        <div className="flex flex-wrap gap-2 px-5 py-4">
          {[
            { label: "All Coupons", value: "all" },
            { label: "Active", value: "active" },
            { label: "Expired", value: "expired" },
            { label: "Limit Reached", value: "used" },
            { label: "Inactive", value: "inactive" },
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeFilter === filter.value
                  ? "bg-[#1D4933] text-white"
                  : "bg-[#F3F5EF] text-gray-600 hover:bg-[#E5EDE2]"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-[#F7F8F3]">
              <tr className="text-xs uppercase tracking-wider text-gray-500">
                <th className="px-5 py-4">Coupon Code</th>
                <th className="px-5 py-4">Discount</th>
                <th className="px-5 py-4">Minimum Order</th>
                <th className="px-5 py-4">Usage</th>
                <th className="px-5 py-4">Expiry Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-14 text-center text-gray-500">
                    Loading coupons...
                  </td>
                </tr>
              ) : filteredCoupons.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-14 text-center">
                    <TicketPercent
                      size={40}
                      className="mx-auto mb-3 text-gray-300"
                    />

                    <p className="font-semibold text-gray-600">
                      No coupons found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Create a coupon or change your search/filter.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCoupons.map((coupon) => {
                  const status = getStatus(coupon);

                  return (
                    <tr
                      key={coupon._id}
                      className="transition hover:bg-[#FAFBF8]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-[#1D4933]">
                            <TicketPercent size={21} />
                          </div>

                          <div>
                            <p className="font-bold tracking-wide text-[#1D4933]">
                              {coupon.code}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {coupon.discountType} Discount
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-bold text-gray-800">
                          {coupon.discountType === "Percentage"
                            ? `${coupon.discountValue}%`
                            : `₹${formatAmount(coupon.discountValue)}`}
                        </span>

                        {coupon.maxDiscount !== null &&
                          coupon.maxDiscount !== undefined &&
                          coupon.discountType === "Percentage" && (
                            <p className="mt-1 text-xs text-gray-400">
                              Max ₹{formatAmount(coupon.maxDiscount)}
                            </p>
                          )}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        ₹{formatAmount(coupon.minOrderAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-700">
                          {coupon.usedCount || 0}
                          <span className="font-normal text-gray-400">
                            {" / "}
                            {coupon.usageLimit ?? "Unlimited"}
                          </span>
                        </p>

                        {coupon.usageLimit && (
                          <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                            <div
                              className="h-full rounded-full bg-[#4F984D]"
                              style={{
                                width: `${Math.min(
                                  100,
                                  ((coupon.usedCount || 0) /
                                    coupon.usageLimit) *
                                    100
                                )}%`,
                              }}
                            />
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays size={15} className="text-gray-400" />
                          {formatDate(coupon.expiryDate)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}>
                          {status.label}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => toggleCouponStatus(coupon)}
                            title={coupon.isActive ? "Deactivate" : "Activate"}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                          >
                            {coupon.isActive ? (
                              <ToggleRight size={19} />
                            ) : (
                              <ToggleLeft size={19} />
                            )}
                          </button>

                          <button
                            onClick={() => openEditModal(coupon)}
                            title="Edit Coupon"
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-700 transition hover:bg-green-100"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(coupon)}
                            title="Delete Coupon"
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
          Showing {filteredCoupons.length} of {coupons.length} coupons
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="my-6 w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between bg-[#1D4933] px-6 py-5 text-white">
              <div>
                <h2 className="text-lg font-bold">
                  {editingCoupon ? "Edit Coupon" : "Create New Coupon"}
                </h2>

                <p className="mt-1 text-xs text-green-100">
                  Configure your promotional discount.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 transition hover:bg-white/10"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Coupon Code *
                </label>

                <input
                  type="text"
                  name="code"
                  required
                  value={form.code}
                  onChange={handleFormChange}
                  placeholder="Example: SAVE20"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm uppercase outline-none transition focus:border-[#4F984D] focus:ring-2 focus:ring-[#4F984D]/10"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Discount Type *
                  </label>

                  <select
                    name="discountType"
                    value={form.discountType}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#4F984D]"
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed">Fixed Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Discount Value *
                  </label>

                  <input
                    type="number"
                    name="discountValue"
                    min="0.01"
                    max={form.discountType === "Percentage" ? "100" : undefined}
                    step="0.01"
                    required
                    value={form.discountValue}
                    onChange={handleFormChange}
                    placeholder={
                      form.discountType === "Percentage" ? "20" : "200"
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4F984D]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Minimum Order Amount (₹)
                  </label>

                  <input
                    type="number"
                    name="minOrderAmount"
                    min="0"
                    step="0.01"
                    value={form.minOrderAmount}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4F984D]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Maximum Discount (₹)
                  </label>

                  <input
                    type="number"
                    name="maxDiscount"
                    min="0"
                    step="0.01"
                    value={form.maxDiscount}
                    onChange={handleFormChange}
                    placeholder="Optional"
                    disabled={form.discountType === "Fixed"}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4F984D] disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Expiry Date *
                  </label>

                  <input
                    type="date"
                    name="expiryDate"
                    required
                    min={new Date().toISOString().slice(0, 10)}
                    value={form.expiryDate}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4F984D]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Usage Limit
                  </label>

                  <input
                    type="number"
                    name="usageLimit"
                    min="1"
                    step="1"
                    value={form.usageLimit}
                    onChange={handleFormChange}
                    placeholder="Unlimited if empty"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#4F984D]"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleFormChange}
                  className="h-4 w-4 accent-[#1D4933]"
                />

                <div>
                  <p className="text-sm font-semibold text-gray-700">
                    Active Coupon
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Allow this coupon to be active.
                  </p>
                </div>
              </label>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1D4933] py-3 text-sm font-semibold text-white transition hover:bg-[#285D40] disabled:opacity-60"
                >
                  {saving ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <CheckCircle size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingCoupon
                    ? "Update Coupon"
                    : "Create Coupon"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
