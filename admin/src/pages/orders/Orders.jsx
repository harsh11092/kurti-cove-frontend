import { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";
import api from "../../api/axios";

export default function Order() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders");
      setOrders(response.data.orders || []);
    } catch (err) {
      console.error("Orders loading error:", err);
      setError(
        err.response?.data?.message || "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Fetch complete order details
  const handleViewOrder = async (orderId) => {
    setSelectedOrder(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const response = await api.get(`/orders/${orderId}`);

      const orderData =
        response.data.order || response.data;

      setSelectedOrder(orderData);
    } catch (err) {
      console.error("Order details error:", err);
      setDetailError(
        err.response?.data?.message ||
        "Unable to load order details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDrawer = () => {
    setSelectedOrder(null);
    setDetailError("");
    setDetailLoading(false);
  };

  const orderStats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter(
      o => o.orderStatus === "pending"
    ).length,
    processing: orders.filter(
      o => o.orderStatus === "processing"
    ).length,
    shipped: orders.filter(
      o => o.orderStatus === "shipped"
    ).length,
    delivered: orders.filter(
      o => o.orderStatus === "delivered"
    ).length,
    cancelled: orders.filter(
      o => o.orderStatus === "cancelled"
    ).length,
  }), [orders]);

  const stats = [
    {
      title: "Total Orders",
      value: orderStats.total,
      icon: ShoppingBag,
      color: "bg-[#E1EBD5]",
      iconColor: "text-[#315D40]",
    },
    {
      title: "Pending Orders",
      value: orderStats.pending,
      icon: Clock,
      color: "bg-[#F5EBD2]",
      iconColor: "text-[#A47B28]",
    },
    {
      title: "Processing Orders",
      value: orderStats.processing,
      icon: PackageCheck,
      color: "bg-[#E4E9F5]",
      iconColor: "text-[#536FA7]",
    },
    {
      title: "Shipped Orders",
      value: orderStats.shipped,
      icon: Truck,
      color: "bg-[#E5E9F5]",
      iconColor: "text-[#596C9C]",
    },
    {
      title: "Delivered Orders",
      value: orderStats.delivered,
      icon: PackageCheck,
      color: "bg-[#DDEBD3]",
      iconColor: "text-[#28683F]",
    },
    {
      title: "Cancelled Orders",
      value: orderStats.cancelled,
      icon: XCircle,
      color: "bg-[#F5DEDA]",
      iconColor: "text-[#B44D40]",
    },
  ];

  // Search and filters
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (order.orderNumber || "").toLowerCase().includes(searchText) ||
        (order.customer?.name || "").toLowerCase().includes(searchText) ||
        (order.customer?.email || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" ||
        order.orderStatus === statusFilter;

      const matchesPayment =
        paymentFilter === "all" ||
        order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const formatPrice = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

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

  // Address can be an object or a string
  const getAddress = (address) => {
    if (!address) return "Address not available";

    if (typeof address === "string") {
      return address;
    }

    return [
      address.addressLine1,
      address.addressLine2,
      address.street,
      address.city,
      address.state,
      address.postalCode || address.zipCode || address.pincode,
      address.country,
    ].filter(Boolean).join(", ") || "Address not available";
  };

  return (
    <div className="w-full space-y-6">

      {/* HEADER */}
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
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center gap-2 rounded-full border border-[#DCE5D5] bg-[#FFFEF8] px-5 py-3 text-sm font-semibold text-[#28683F] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Orders
        </button>
      </section>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* OVERVIEW CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              style={{ animationDelay: `${index * 80}ms` }}
              className="order-card flex min-h-[125px] items-center gap-4 rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#A8C78A] hover:shadow-[0_14px_30px_rgba(40,104,63,0.13)]"
            >
              <div
                className={`order-card-icon flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${stat.color}`}
              >
                <Icon size={26} className={stat.iconColor} />
              </div>

              <div>
                <p className="text-sm text-[#687166]">
                  {stat.title}
                </p>

                <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
                  {loading ? "—" : stat.value}
                </h2>
              </div>
            </div>
          );
        })}
      </section>

      {/* ORDERS TABLE */}
      <section className="overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEBDD] p-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#173F2D]">
              All Orders
            </h2>

            <p className="mt-1 text-xs text-[#899087]">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#687166]">
            <SlidersHorizontal size={17} />
            Manage Orders
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="grid grid-cols-1 gap-3 border-b border-[#EEEBDD] p-5 md:grid-cols-3">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899087]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID or customer..."
              className="w-full rounded-xl border border-[#DCE5D5] bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#4F984D] focus:ring-2 focus:ring-[#4F984D]/10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#DCE5D5] bg-white px-4 py-3 text-sm text-[#405143] outline-none focus:border-[#4F984D]"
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
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-xl border border-[#DCE5D5] bg-white px-4 py-3 text-sm text-[#405143] outline-none focus:border-[#4F984D]"
          >
            <option value="all">All Payment Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="py-12 text-center text-sm text-[#687166]">
            Loading orders...
          </div>
        )}

        {/* TABLE */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead>
                <tr className="bg-[#F5F6EE] text-xs uppercase tracking-wide text-[#687166]">
                  <th className="px-5 py-4 font-semibold">Order ID</th>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Items</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Payment</th>
                  <th className="px-5 py-4 font-semibold">Order Status</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t border-[#EEEBDD] transition-colors hover:bg-[#F8FAF3]"
                  >
                    <td className="px-5 py-4">
                      <span className="font-semibold text-[#28683F]">
                        #{order.orderNumber || order._id?.slice(-6)}
                      </span>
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
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${paymentStyle(order.paymentStatus)}`}
                      >
                        {formatLabel(order.paymentStatus)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(order.orderStatus)}`}
                      >
                        {formatLabel(order.orderStatus)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#687166]">
                      {formatDate(order.createdAt)}
                    </td>

                    {/* FUNCTIONAL VIEW BUTTON */}
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleViewOrder(order._id)}
                        className="flex items-center gap-1 rounded-lg border border-[#DCE5D5] px-3 py-2 text-xs font-semibold text-[#28683F] transition hover:bg-[#EAF1E4]"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredOrders.length === 0 && (
              <div className="py-12 text-center">
                <Search
                  size={35}
                  className="mx-auto mb-3 text-[#A5AE9A]"
                />

                <h3 className="font-semibold text-[#263B2D]">
                  No matching orders found
                </h3>

                <p className="mt-1 text-sm text-[#899087]">
                  Try changing your search or filters.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* ORDER DETAILS DRAWER */}
      {(selectedOrder || detailLoading || detailError) && (
        <div className="fixed inset-0 z-[100] flex justify-end">

          {/* BACKDROP */}
          <button
            type="button"
            aria-label="Close order details"
            onClick={closeDrawer}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          {/* DRAWER */}
          <div className="order-drawer relative z-10 flex h-full w-full max-w-[540px] flex-col bg-[#FFFEF8] shadow-2xl">

            {/* DRAWER HEADER */}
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
                className="rounded-full p-2 text-[#536354] transition hover:bg-[#E5EBDD]"
              >
                <X size={22} />
              </button>
            </div>

            {/* DRAWER BODY */}
            <div className="flex-1 overflow-y-auto p-6">

              {detailLoading && (
                <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-[#687166]">
                  <RefreshCw size={30} className="animate-spin text-[#4F984D]" />
                  <p className="text-sm">Loading order details...</p>
                </div>
              )}

              {detailError && !detailLoading && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {detailError}
                </div>
              )}

              {selectedOrder && !detailLoading && (
                <div className="space-y-6">

                  {/* ORDER SUMMARY */}
                  <div className="rounded-2xl border border-[#DCE5D5] bg-[#F5F8F0] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#899087]">
                          Order Number
                        </p>

                        <h3 className="mt-1 text-xl font-bold text-[#28683F]">
                          #{selectedOrder.orderNumber || selectedOrder._id}
                        </h3>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(selectedOrder.orderStatus)}`}
                      >
                        {formatLabel(selectedOrder.orderStatus)}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-sm text-[#687166]">
                      <CalendarDays size={16} />
                      {formatDate(selectedOrder.createdAt)}
                    </div>
                  </div>

                  {/* CUSTOMER INFORMATION */}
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

                  {/* SHIPPING ADDRESS */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#173F2D]">
                      <MapPin size={18} />
                      Shipping Address
                    </h3>

                    <div className="rounded-xl border border-[#E6E3D5] p-4 text-sm leading-6 text-[#687166]">
                      {getAddress(selectedOrder.shippingAddress)}
                    </div>
                  </div>

                  {/* ORDERED PRODUCTS */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#173F2D]">
                      <Package size={18} />
                      Ordered Products
                    </h3>

                    <div className="space-y-3">
                      {selectedOrder.items?.length > 0 ? (
                        selectedOrder.items.map((item, index) => (
                          <div
                            key={item._id || index}
                            className="flex gap-3 rounded-xl border border-[#E6E3D5] p-3"
                          >
                            <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F1F2EA]">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name || "Product"}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <Package size={25} className="text-[#A5AE9A]" />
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
                        ))
                      ) : (
                        <p className="rounded-xl border border-[#E6E3D5] p-4 text-sm text-[#899087]">
                          No product details available.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* PAYMENT INFORMATION */}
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
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStyle(selectedOrder.paymentStatus)}`}
                        >
                          {formatLabel(selectedOrder.paymentStatus)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* PRICE SUMMARY */}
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
                        <span className="text-[#899087]">Shipping Charges</span>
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

                </div>
              )}
            </div>

            {/* DRAWER FOOTER */}
            <div className="border-t border-[#E6E3D5] bg-[#F5F6EE] p-4">
              <button
                type="button"
                onClick={closeDrawer}
                className="w-full rounded-xl bg-[#1D4933] py-3 font-semibold text-white transition hover:bg-[#315D40]"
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

        .order-card-icon {
          transition: transform 0.3s ease;
        }

        .order-card:hover .order-card-icon {
          transform: scale(1.12) rotate(5deg);
        }

        @keyframes drawerSlide {
          from {
            opacity: 0;
            transform: translateX(40px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .order-drawer {
          animation: drawerSlide 0.3s ease-out;
        }

        @media (prefers-reduced-motion: reduce) {
          .order-card,
          .order-drawer {
            animation: none;
            transition: none;
          }
        }
      `}</style>

    </div>
  );
}