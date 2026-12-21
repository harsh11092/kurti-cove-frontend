
import { useEffect, useState, useCallback } from "react";
import {
  Users,
  UserCheck,
  ShoppingBag,
  Wallet,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Eye,
  X,
  User,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  Package,
  ChevronLeft,
  ChevronRight,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import api from "../../api/axios";

const LIMIT = 10;

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalOrders: 0,
    totalSpent: 0,
  });

  const [activeFilter, setActiveFilter] = useState("all");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [totalSpent, setTotalSpent] = useState(0);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  // FETCH CUSTOMERS
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customers", {
        params: {
          page,
          limit: LIMIT,
          search,
          filter:
            activeFilter === "orders"
              ? "withOrders"
              : activeFilter === "spending"
                ? "withSpending"
                : "all",
        },
      });

      setCustomers(response.data.customers || []);
      setTotalCustomers(response.data.totalCustomers || 0);
      setTotalPages(Math.max(1, response.data.totalPages || 1));

      setStats({
        totalCustomers:
          response.data.stats?.totalCustomers || 0,
        totalOrders:
          response.data.stats?.totalOrders || 0,
        totalSpent:
          response.data.stats?.totalSpent || 0,
      });
    } catch (err) {
      console.error("Customers loading error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, activeFilter]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // FILTER CARD CLICK
  const handleCardClick = (filter) => {
    setActiveFilter(filter);
    setPage(1);
  };

  // CLEAR FILTER AND SEARCH
  const handleClear = () => {
    setSearch("");
    setPage(1);
    setActiveFilter("all");
    setError("");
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

  // CUSTOMER DETAILS
  const openCustomer = async (id) => {
    setSelectedCustomer(null);
    setCustomerOrders([]);
    setDetailError("");
    setMessage("");
    setDetailLoading(true);

    try {
      const response = await api.get(`/customers/${id}`);
      const data = response.data;

      setSelectedCustomer(data.customer);
      setCustomerOrders(data.orders || []);
      setTotalSpent(data.totalSpent || 0);
    } catch (err) {
      setDetailError(
        err.response?.data?.message ||
          "Unable to load customer details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDrawer = () => {
    setSelectedCustomer(null);
    setCustomerOrders([]);
    setDetailError("");
    setMessage("");
    setDetailLoading(false);
  };

  // CREATE CUSTOMER
  const openCreateForm = () => {
    setEditingCustomer(null);
    setMessage("");

    setForm({
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    });

    setShowForm(true);
  };

  // EDIT CUSTOMER
  const openEditForm = (customer) => {
    setEditingCustomer(customer);
    setMessage("");

    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
      city: customer.city || "",
      state: customer.state || "",
      pincode: customer.pincode || "",
    });

    setShowForm(true);
  };

  const handleFormChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // SAVE CUSTOMER
  const handleSaveCustomer = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      if (editingCustomer) {
        await api.put(
          `/customers/${editingCustomer._id}`,
          form
        );
      } else {
        await api.post("/customers", form);
      }

      setShowForm(false);
      setEditingCustomer(null);
      await fetchCustomers();
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Unable to save customer."
      );
    } finally {
      setSaving(false);
    }
  };

  // DEACTIVATE CUSTOMER
  const handleDeleteCustomer = async (customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${customer.name}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/customers/${customer._id}`);

      closeDrawer();
      await fetchCustomers();
    } catch (err) {
      setDetailError(
        err.response?.data?.message ||
          "Unable to deactivate customer."
      );
    }
  };

  const cardData = [
    {
      id: "all",
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: Users,
      color: "bg-[#E1EBD5]",
      iconColor: "text-[#315D40]",
    },
    {
      id: "page",
      title: "Customers on Page",
      value: customers.length,
      icon: UserCheck,
      color: "bg-[#DDEBD3]",
      iconColor: "text-[#28683F]",
    },
    {
      id: "orders",
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "bg-[#E4E9F5]",
      iconColor: "text-[#536FA7]",
    },
    {
      id: "spending",
      title: "Customer Spending",
      value: formatPrice(stats.totalSpent),
      icon: Wallet,
      color: "bg-[#F5EBD2]",
      iconColor: "text-[#A47B28]",
    },
  ];

  const activeTitle =
    activeFilter === "orders"
      ? "Customers With Orders"
      : activeFilter === "spending"
        ? "Customers With Spending"
        : activeFilter === "page"
          ? "Customers on Current Page"
          : "All Customers";

  return (
    <div className="w-full space-y-6">
      {/* PAGE HEADER */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[30px] font-bold text-[#173F2D] md:text-[36px]">
            Customers
          </h1>

          <p className="mt-1 text-sm text-[#687166]">
            Manage your customer information and purchase history.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchCustomers}
            disabled={loading}
            className="flex items-center gap-2 rounded-full border border-[#DCE5D5] bg-[#FFFEF8] px-5 py-3 text-sm font-semibold text-[#28683F] shadow-sm hover:shadow-md disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="flex items-center gap-2 rounded-full bg-[#1D4933] px-5 py-3 text-sm font-semibold text-white hover:bg-[#315D40]"
          >
            <Plus size={17} />
            Add Customer
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* CLICKABLE SUMMARY CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cardData.map((stat, index) => {
          const Icon = stat.icon;
          const isActive = activeFilter === stat.id;

          return (
            <button
              type="button"
              key={stat.id}
              onClick={() => handleCardClick(stat.id)}
              style={{ animationDelay: `${index * 80}ms` }}
              aria-pressed={isActive}
              className={`customer-card flex min-h-[125px] w-full items-center gap-4 rounded-2xl border p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#A8C78A] hover:shadow-lg ${
                isActive
                  ? "border-[#4F984D] bg-[#F0F6E9] ring-2 ring-[#A8C78A]"
                  : "border-[#E6E3D5] bg-[#FFFEF8]"
              }`}
            >
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${stat.color}`}
              >
                <Icon size={26} className={stat.iconColor} />
              </div>

              <div className="min-w-0">
                <p className="text-sm text-[#687166]">
                  {stat.title}
                </p>

                <h2 className="mt-1 font-serif text-2xl font-bold text-[#173F2D]">
                  {stat.value}
                </h2>
              </div>
            </button>
          );
        })}
      </section>

      {/* CUSTOMERS TABLE */}
      <section className="overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEBDD] p-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#173F2D]">
              {activeTitle}
            </h2>

            <p className="mt-1 text-xs text-[#899087]">
              Showing {customers.length} of {totalCustomers} customers
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#687166]">
            <SlidersHorizontal size={17} />
            Manage Customers
          </div>
        </div>

        {/* SEARCH */}
        <div className="flex flex-wrap items-center gap-3 border-b border-[#EEEBDD] p-5">
          <div className="relative min-w-[220px] max-w-md flex-1">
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
              placeholder="Search name, email or phone..."
              className="w-full rounded-xl border border-[#DCE5D5] bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-[#4F984D]"
            />
          </div>

          <button
            type="button"
            onClick={handleClear}
            disabled={
              !search &&
              page === 1 &&
              activeFilter === "all"
            }
            className="rounded-xl border border-[#DCE5D5] bg-white px-5 py-3 text-sm font-semibold text-[#28683F] hover:bg-[#EAF1E4] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear
          </button>
        </div>

        {loading && (
          <div className="py-12 text-center text-sm text-[#687166]">
            Loading customers...
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="bg-[#F5F6EE] text-xs uppercase tracking-wide text-[#687166]">
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Orders</th>
                  <th className="px-5 py-4">Total Spent</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer._id}
                    className="border-t border-[#EEEBDD] hover:bg-[#F8FAF3]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#263B2D]">
                        {customer.name}
                      </p>

                      <p className="mt-1 text-xs text-[#899087]">
                        {customer.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#687166]">
                      {customer.phone || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#405143]">
                      {customer.totalOrders || 0}
                    </td>

                    <td className="px-5 py-4 font-semibold text-[#28683F]">
                      {formatPrice(customer.totalSpent)}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#687166]">
                      {formatDate(customer.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => openCustomer(customer._id)}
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

            {customers.length === 0 && (
              <div className="py-12 text-center text-sm text-[#899087]">
                No customers found.
              </div>
            )}
          </div>
        )}

        {/* PAGINATION */}
        {!loading && !error && totalCustomers > 0 && (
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

      {/* CUSTOMER DETAILS DRAWER */}
      {(selectedCustomer || detailLoading || detailError) && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <button
            type="button"
            aria-label="Close customer details"
            onClick={closeDrawer}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          <div className="relative z-10 flex h-full w-full max-w-[540px] flex-col bg-[#FFFEF8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6E3D5] bg-[#F5F6EE] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#173F2D]">
                  Customer Details
                </h2>

                <p className="mt-1 text-xs text-[#899087]">
                  Customer profile and order history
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
                  Loading customer details...
                </div>
              )}

              {detailError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {detailError}
                </div>
              )}

              {selectedCustomer && !detailLoading && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-[#DCE5D5] bg-[#F5F8F0] p-5">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#DDEBD3]">
                        <User size={27} className="text-[#28683F]" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-xl font-bold text-[#173F2D]">
                          {selectedCustomer.name}
                        </h3>

                        <p className="mt-1 break-all text-sm text-[#687166]">
                          {selectedCustomer.email}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white p-3">
                        <p className="text-xs text-[#899087]">
                          Total Orders
                        </p>

                        <p className="mt-1 text-xl font-bold text-[#173F2D]">
                          {customerOrders.length}
                        </p>
                      </div>

                      <div className="rounded-xl bg-white p-3">
                        <p className="text-xs text-[#899087]">
                          Total Spent
                        </p>

                        <p className="mt-1 text-lg font-bold text-[#28683F]">
                          {formatPrice(totalSpent)}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 flex items-center gap-2 text-sm text-[#687166]">
                      <CalendarDays size={16} />
                      Joined {formatDate(selectedCustomer.createdAt)}
                    </p>
                  </div>

                  {/* CONTACT INFORMATION */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#173F2D]">
                      <User size={18} />
                      Contact Information
                    </h3>

                    <div className="space-y-3 rounded-xl border border-[#E6E3D5] p-4">
                      <div className="flex items-center gap-2 text-sm text-[#687166]">
                        <Mail size={16} />
                        <span className="break-all">
                          {selectedCustomer.email}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-[#687166]">
                        <Phone size={16} />
                        {selectedCustomer.phone || "Phone not available"}
                      </div>
                    </div>
                  </div>

                  {/* ADDRESS */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#173F2D]">
                      <MapPin size={18} />
                      Address
                    </h3>

                    <div className="rounded-xl border border-[#E6E3D5] p-4 text-sm leading-6 text-[#687166]">
                      {[
                        selectedCustomer.address,
                        selectedCustomer.city,
                        selectedCustomer.state,
                        selectedCustomer.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Address not available"}
                    </div>
                  </div>

                  {/* ORDER HISTORY */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#173F2D]">
                      <ShoppingBag size={18} />
                      Order History
                    </h3>

                    <div className="space-y-3">
                      {customerOrders.map((order) => (
                        <div
                          key={order._id}
                          className="rounded-xl border border-[#E6E3D5] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold text-[#28683F]">
                              #{order.orderNumber || order._id.slice(-6)}
                            </p>

                            <span className="rounded-full bg-[#E1EBD5] px-3 py-1 text-xs font-semibold text-[#315D40]">
                              {order.orderStatus || "Unknown"}
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-[#899087]">
                            {formatDate(order.createdAt)}
                          </p>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1 text-sm text-[#687166]">
                              <Package size={15} />
                              {order.items?.length || 0} Products
                            </span>

                            <span className="font-semibold text-[#28683F]">
                              {formatPrice(order.totalAmount)}
                            </span>
                          </div>
                        </div>
                      ))}

                      {customerOrders.length === 0 && (
                        <p className="rounded-xl border border-[#E6E3D5] p-4 text-sm text-[#899087]">
                          No orders found for this customer.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => openEditForm(selectedCustomer)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE5D5] py-3 text-sm font-semibold text-[#28683F] hover:bg-[#EAF1E4]"
                    >
                      <Save size={16} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteCustomer(selectedCustomer)
                      }
                      className="flex items-center justify-center gap-2 rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                      Deactivate
                    </button>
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

      {/* ADD / EDIT CUSTOMER MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6E3D5] bg-[#F5F6EE] px-6 py-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#173F2D]">
                  {editingCustomer ? "Edit Customer" : "Add Customer"}
                </h2>

                <p className="mt-1 text-xs text-[#899087]">
                  Enter customer information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full p-2 text-[#536354] hover:bg-[#E5EBDD]"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="space-y-4 p-6">
              {[
                { name: "name", label: "Full Name", required: true },
                { name: "email", label: "Email Address", required: true },
                { name: "phone", label: "Phone Number" },
                { name: "address", label: "Address" },
                { name: "city", label: "City" },
                { name: "state", label: "State" },
                { name: "pincode", label: "Pincode" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm font-medium text-[#405143]">
                    {field.label}
                  </label>

                  <input
                    type="text"
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleFormChange}
                    required={Boolean(field.required)}
                    disabled={
                      editingCustomer && field.name === "email"
                    }
                    className="w-full rounded-xl border border-[#DCE5D5] bg-white px-4 py-3 text-sm outline-none focus:border-[#4F984D] disabled:bg-gray-100"
                  />
                </div>
              ))}

              {message && (
                <p className="text-sm text-red-600">{message}</p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4933] py-3 font-semibold text-white hover:bg-[#315D40] disabled:opacity-50"
              >
                <Save size={17} />
                {saving
                  ? "Saving..."
                  : editingCustomer
                    ? "Update Customer"
                    : "Create Customer"}
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes customerFadeUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .customer-card {
          animation: customerFadeUp 0.55s ease both;
        }

        @media (prefers-reduced-motion: reduce) {
          .customer-card {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
};