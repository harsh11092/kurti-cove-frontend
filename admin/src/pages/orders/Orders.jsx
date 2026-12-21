
import { useEffect, useState, useCallback } from "react";
import {
  ShoppingBag,
  Clock,
  PackageCheck,
  Truck,
  XCircle,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Eye,
  X,
  User,
  MapPin,
  CreditCard,
  CalendarDays,
  Package,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  Save,
} from "lucide-react";
import api from "../../api/axios";

const LIMIT = 10;

export default function Order() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [summary, setSummary] = useState({
    totalOrders: 0,
    pending: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  });

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const [saving, setSaving] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const [editOrderStatus, setEditOrderStatus] = useState("pending");
  const [editPaymentStatus, setEditPaymentStatus] = useState("pending");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders", {
        params: {
          page,
          limit: LIMIT,
          search,
          orderStatus: statusFilter === "all" ? "" : statusFilter,
          paymentStatus: paymentFilter === "all" ? "" : paymentFilter,
        },
      });

      setOrders(response.data.orders || []);
      setTotalOrders(response.data.totalOrders || 0);
      setTotalPages(Math.max(1, response.data.totalPages || 1));
    } catch (err) {
      console.error("Orders loading error:", err);
      setError(err.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, paymentFilter]);

  const fetchSummary = async () => {
    try {
      const response = await api.get("/orders/stats");
      const stats = response.data.stats || {};

      setSummary({
        totalOrders: stats.totalOrders || 0,
        pending: stats.pending || 0,
        processing: stats.processing || 0,
        shipped: stats.shipped || 0,
        delivered: stats.delivered || 0,
        cancelled: stats.cancelled || 0,
      });
    } catch (err) {
      console.error("Order summary error:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleCardClick = (filter) => {
    setPage(1);
    setStatusFilter(filter);
  };

  const handleViewOrder = async (orderId) => {
    setSelectedOrder(null);
    setDetailError("");
    setUpdateMessage("");
    setDetailLoading(true);

    try {
      const response = await api.get(`/orders/${orderId}`);
      const order = response.data.order || response.data;

      setSelectedOrder(order);
      setEditOrderStatus(order.orderStatus || "pending");
      setEditPaymentStatus(order.paymentStatus || "pending");
    } catch (err) {
      setDetailError(
        err.response?.data?.message || "Unable to load order details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;

    try {
      setSaving(true);
      setUpdateMessage("");

      const response = await api.put(`/orders/${selectedOrder._id}`, {
        orderStatus: editOrderStatus,
        paymentStatus: editPaymentStatus,
      });

      const updatedOrder = response.data.order;

      setSelectedOrder(updatedOrder);
      setEditOrderStatus(updatedOrder.orderStatus);
      setEditPaymentStatus(updatedOrder.paymentStatus);

      setUpdateMessage("Order updated successfully!");

      await fetchOrders();
      await fetchSummary();
    } catch (err) {
      setUpdateMessage(
        err.response?.data?.message || "Unable to update order."
      );
    } finally {
      setSaving(false);
    }
  };

  const closeDrawer = () => {
    setSelectedOrder(null);
    setDetailError("");
    setUpdateMessage("");
    setDetailLoading(false);
  };

  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusStyle = (status) => {
    const styles = {
      pending: "bg-amber-100 text-amber-700",
      confirmed: "bg-blue-100 text-blue-700",
      processing: "bg-indigo-100 text-indigo-700",
      shipped: "bg-purple-100 text-purple-700",
      delivered: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const paymentStyle = (status) => {
    const styles = {
      paid: "bg-green-100 text-green-700",
      pending: "bg-amber-100 text-amber-700",
      failed: "bg-red-100 text-red-700",
      refunded: "bg-purple-100 text-purple-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const formatLabel = (value) => {
    if (!value) return "Unknown";
    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const getAddress = (address) => {
    if (!address) return "Address not available";
    if (typeof address === "string") return address;

    return [
      address.address,
      address.addressLine1,
      address.addressLine2,
      address.street,
      address.city,
      address.state,
      address.pincode,
      address.postalCode,
      address.country,
    ]
      .filter(Boolean)
      .join(", ") || "Address not available";
  };

  const stats = [
    {
      title: "Total Orders",
      value: summary.totalOrders,
      filter: "all",
      icon: ShoppingBag,
      color: "bg-[#E1EBD5]",
      iconColor: "text-[#315D40]",
    },
    {
      title: "Pending Orders",
      value: summary.pending,
      filter: "pending",
      icon: Clock,
      color: "bg-[#F5EBD2]",
      iconColor: "text-[#A47B28]",
    },
    {
      title: "Processing Orders",
      value: summary.processing,
      filter: "processing",
      icon: PackageCheck,
      color: "bg-[#E4E9F5]",
      iconColor: "text-[#536FA7]",
    },
    {
      title: "Shipped Orders",
      value: summary.shipped,
      filter: "shipped",
      icon: Truck,
      color: "bg-[#E5E9F5]",
      iconColor: "text-[#596C9C]",
    },
    {
      title: "Delivered Orders",
      value: summary.delivered,
      filter: "delivered",
      icon: PackageCheck,
      color: "bg-[#DDEBD3]",
      iconColor: "text-[#28683F]",
    },
    {
      title: "Cancelled Orders",
      value: summary.cancelled,
      filter: "cancelled",
      icon: XCircle,
      color: "bg-[#F5DEDA]",
      iconColor: "text-[#B44D40]",
    },
  ];

  return (
    <div className="w-full space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[30px] font-bold text-[#173F2D] md:text-[36px]">
            Orders
          </h1>
          <p className="mt-1 text-sm text-[#687166]">
            Manage and track your customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            fetchOrders();
            fetchSummary();
          }}
          disabled={loading}
          className="flex items-center gap-2 rounded-full border border-[#DCE5D5] bg-[#FFFEF8] px-5 py-3 text-sm font-semibold text-[#28683F] shadow-sm hover:shadow-md disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh Orders
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Clickable Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const isActive = statusFilter === stat.filter;

          return (
            <button
              type="button"
              key={stat.title}
              onClick={() => handleCardClick(stat.filter)}
              aria-pressed={isActive}
              style={{ animationDelay: `${index * 80}ms` }}
              className={`order-card flex min-h-[125px] w-full items-center gap-4 rounded-2xl border bg-[#FFFEF8] p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#A8C78A] hover:shadow-lg ${
                isActive
                  ? "border-[#4F984D] ring-2 ring-[#A8C78A]"
                  : "border-[#E6E3D5]"
              }`}
            >
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${stat.color}`}
              >
                <Icon size={26} className={stat.iconColor} />
              </div>

              <div>
                <p className="text-sm text-[#687166]">{stat.title}</p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
                  {stat.value}
                </h2>
                <p className="mt-1 text-xs text-[#899087]">
                  Click to view orders
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Orders Table */}
      <section className="overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEBDD] p-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#173F2D]">
              {statusFilter === "all"
                ? "All Orders"
                : `${formatLabel(statusFilter)} Orders`}
            </h2>
            <p className="mt-1 text-xs text-[#899087]">
              Showing {orders.length} of {totalOrders} orders
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#687166]">
            <SlidersHorizontal size={17} />
            Manage Orders
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-b border-[#EEEBDD] p-5 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899087]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search order ID or customer..."
              className="w-full rounded-xl border border-[#DCE5D5] bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-[#4F984D]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
            className="rounded-xl border border-[#DCE5D5] bg-white px-4 py-3 text-sm text-[#405143] outline-none"
          >
            <option value="all">All Order Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => {
              setPage(1);
              setPaymentFilter(e.target.value);
            }}
            className="rounded-xl border border-[#DCE5D5] bg-white px-4 py-3 text-sm text-[#405143] outline-none"
          >
            <option value="all">All Payment Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {loading && (
          <div className="py-12 text-center text-sm text-[#687166]">
            Loading orders...
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead>
                <tr className="bg-[#F5F6EE] text-xs uppercase tracking-wide text-[#687166]">
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Order Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t border-[#EEEBDD] hover:bg-[#F8FAF3]"
                  >
                    <td className="px-5 py-4 font-semibold text-[#28683F]">
                      #{order.orderNumber || order._id?.slice(-6)}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#263B2D]">
                        {order.customer?.name || "Guest"}
                      </p>
                      <p className="mt-1 text-xs text-[#899087]">
                        {order.customer?.email || "No email"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-[#405143]">
                        {order.items?.length || 0} Products
                      </p>
                      <p className="mt-1 max-w-[140px] truncate text-xs text-[#899087]">
                        {order.items?.[0]?.name || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#263B2D]">
                      {formatPrice(order.totalAmount)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${paymentStyle(
                          order.paymentStatus
                        )}`}
                      >
                        {formatLabel(order.paymentStatus)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(
                          order.orderStatus
                        )}`}
                      >
                        {formatLabel(order.orderStatus)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#687166]">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleViewOrder(order._id)}
                        className="flex items-center gap-1 rounded-lg border border-[#DCE5D5] px-3 py-2 text-xs font-semibold text-[#28683F] hover:bg-[#EAF1E4]"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {orders.length === 0 && (
              <div className="py-12 text-center text-sm text-[#899087]">
                No matching orders found.
              </div>
            )}
          </div>
        )}

        {!loading && !error && totalOrders > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEEBDD] p-5">
            <p className="text-sm text-[#687166]">
              Page {page} of {totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="flex items-center gap-1 rounded-lg border border-[#DCE5D5] px-3 py-2 text-sm disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                className="flex items-center gap-1 rounded-lg border border-[#DCE5D5] px-3 py-2 text-sm disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Order Details Drawer */}
      {(selectedOrder || detailLoading || detailError) && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <button
            type="button"
            aria-label="Close order details"
            onClick={closeDrawer}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          <div className="relative z-10 flex h-full w-full max-w-[540px] flex-col bg-[#FFFEF8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6E3D5] bg-[#F5F6EE] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#173F2D]">
                  Order Details
                </h2>
                <p className="mt-1 text-xs text-[#899087]">
                  Complete order information
                </p>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                className="rounded-full p-2 text-[#536354] hover:bg-[#E5EBDD]"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {detailLoading && (
                <div className="py-12 text-center text-sm text-[#687166]">
                  Loading order details...
                </div>
              )}

              {detailError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {detailError}
                </div>
              )}

              {selectedOrder && !detailLoading && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-[#DCE5D5] bg-[#F5F8F0] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#899087]">Order Number</p>
                        <h3 className="mt-1 text-xl font-bold text-[#28683F]">
                          #{selectedOrder.orderNumber || selectedOrder._id}
                        </h3>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(
                          selectedOrder.orderStatus
                        )}`}
                      >
                        {formatLabel(selectedOrder.orderStatus)}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-sm text-[#687166]">
                      <CalendarDays size={16} />
                      {formatDate(selectedOrder.createdAt)}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#173F2D]">
                      <User size={18} />
                      Customer Information
                    </h3>

                    <div className="space-y-3 rounded-xl border border-[#E6E3D5] p-4">
                      <p className="font-semibold text-[#263B2D]">
                        {selectedOrder.customer?.name || "Guest"}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-[#687166]">
                        <Mail size={15} />
                        {selectedOrder.customer?.email || "Email not available"}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[#687166]">
                        <Phone size={15} />
                        {selectedOrder.customer?.phone || "Phone not available"}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#173F2D]">
                      <MapPin size={18} />
                      Shipping Address
                    </h3>
                    <div className="rounded-xl border border-[#E6E3D5] p-4 text-sm leading-6 text-[#687166]">
                      {getAddress(selectedOrder.shippingAddress)}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#173F2D]">
                      <Package size={18} />
                      Ordered Products
                    </h3>

                    <div className="space-y-3">
                      {selectedOrder.items?.map((item, index) => (
                        <div
                          key={item._id || index}
                          className="flex gap-3 rounded-xl border border-[#E6E3D5] p-3"
                        >
                          <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F1F2EA]">
                            {item.image ? (
                              <img
                                src={
                                  item.image.startsWith("http")
                                    ? item.image
                                    : `http://localhost:5000${
                                        item.image.startsWith("/") ? "" : "/"
                                      }${item.image}`
                                }
                                alt={item.name || "Product"}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <Package
                                  size={25}
                                  className="text-[#A5AE9A]"
                                />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h4 className="font-semibold text-[#263B2D]">
                              {item.name || "Product"}
                            </h4>
                            <p className="mt-1 text-xs text-[#899087]">
                              Size: {item.size || "—"}
                            </p>
                            <p className="mt-1 text-xs text-[#899087]">
                              Quantity: {item.quantity || 0}
                            </p>
                            <p className="mt-2 font-semibold text-[#28683F]">
                              {formatPrice(item.price)}
                            </p>
                          </div>
                        </div>
                      ))}

                      {(!selectedOrder.items ||
                        selectedOrder.items.length === 0) && (
                        <p className="rounded-xl border border-[#E6E3D5] p-4 text-sm text-[#899087]">
                          No product details available.
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#173F2D]">
                      <CreditCard size={18} />
                      Payment Information
                    </h3>

                    <div className="space-y-3 rounded-xl border border-[#E6E3D5] p-4">
                      <div className="flex justify-between gap-3 text-sm">
                        <span className="text-[#899087]">Payment Method</span>
                        <span className="font-semibold text-[#263B2D]">
                          {selectedOrder.paymentMethod || "—"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3 text-sm">
                        <span className="text-[#899087]">Payment Status</span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStyle(
                            selectedOrder.paymentStatus
                          )}`}
                        >
                          {formatLabel(selectedOrder.paymentStatus)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 font-semibold text-[#173F2D]">
                      Price Summary
                    </h3>

                    <div className="space-y-3 rounded-xl border border-[#E6E3D5] p-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#899087]">Subtotal</span>
                        <span className="font-medium text-[#263B2D]">
                          {formatPrice(selectedOrder.subtotal)}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-[#899087]">
                          Shipping Charges
                        </span>
                        <span className="font-medium text-[#263B2D]">
                          {formatPrice(selectedOrder.shippingCharge)}
                        </span>
                      </div>

                      <div className="border-t border-dashed border-[#DCE5D5] pt-3">
                        <div className="flex justify-between">
                          <span className="font-bold text-[#173F2D]">
                            Total Amount
                          </span>
                          <span className="text-xl font-bold text-[#28683F]">
                            {formatPrice(selectedOrder.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 font-semibold text-[#173F2D]">
                      Update Order
                    </h3>

                    <div className="space-y-4 rounded-xl border border-[#E6E3D5] p-4">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-[#405143]">
                          Order Status
                        </label>
                        <select
                          value={editOrderStatus}
                          onChange={(e) => setEditOrderStatus(e.target.value)}
                          className="w-full rounded-xl border border-[#DCE5D5] bg-white px-4 py-3 text-sm outline-none focus:border-[#4F984D]"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-[#405143]">
                          Payment Status
                        </label>
                        <select
                          value={editPaymentStatus}
                          onChange={(e) => setEditPaymentStatus(e.target.value)}
                          className="w-full rounded-xl border border-[#DCE5D5] bg-white px-4 py-3 text-sm outline-none focus:border-[#4F984D]"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </div>

                      {updateMessage && (
                        <p className="text-sm text-[#28683F]">
                          {updateMessage}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleUpdateOrder}
                        disabled={saving}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4933] py-3 font-semibold text-white hover:bg-[#315D40] disabled:opacity-50"
                      >
                        <Save size={17} />
                        {saving ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-[#E6E3D5] bg-[#F5F6EE] p-4">
              <button
                type="button"
                onClick={closeDrawer}
                className="w-full rounded-xl bg-[#1D4933] py-3 font-semibold text-white hover:bg-[#315D40]"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes orderFadeUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .order-card {
          animation: orderFadeUp 0.55s ease both;
        }

        @media (prefers-reduced-motion: reduce) {
          .order-card {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
};

