
import { useEffect, useMemo, useState } from "react";
import {
  Package,
  Boxes,
  AlertTriangle,
  XCircle,
  Search,
  Plus,
  Minus,
  History,
  RefreshCw,
  X,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle,
  SlidersHorizontal,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalStock: 0,
    lowStock: 0,
    outOfStock: 0,
  });

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedSummary, setSelectedSummary] = useState("products");

  const [showModal, setShowModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [stockType, setStockType] = useState("Stock In");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchInventory = async () => {
    try {
      setLoading(true);

      const response = await api.get("/inventory");

      setProducts(response.data.products || []);
      setStats(
        response.data.stats || {
          totalProducts: 0,
          totalStock: 0,
          lowStock: 0,
          outOfStock: 0,
        }
      );
    } catch (error) {
      console.error("Inventory fetch error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to load inventory",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1D4933",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);

      const response = await api.get("/inventory/history");
      setHistory(response.data.history || []);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "History loading failed",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1D4933",
      });
    } finally {
      setHistoryLoading(false);
    }
  };

  const openHistory = () => {
    setShowHistory(true);
    fetchHistory();
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        (product.name || "").toLowerCase().includes(searchText) ||
        (product.sku || "").toLowerCase().includes(searchText) ||
        (product.category?.name || "").toLowerCase().includes(searchText);

      const stock = Number(product.stock) || 0;

      let matchesFilter = true;

      if (activeFilter === "low") {
        matchesFilter = stock > 0 && stock <= 10;
      } else if (activeFilter === "out") {
        matchesFilter = stock === 0;
      } else if (activeFilter === "available") {
        matchesFilter = stock > 10;
      }

      return matchesSearch && matchesFilter;
    });
  }, [products, search, activeFilter]);

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setSelectedSummary(null);
    setShowHistory(false);
  };

  const openStockModal = (product, type) => {
    setSelectedProduct(product);
    setStockType(type);
    setQuantity("");
    setNote("");
    setShowModal(true);
  };

  const handleStockUpdate = async (e) => {
    e.preventDefault();

    const stockQuantity = Number(quantity);

    if (!Number.isInteger(stockQuantity) || stockQuantity <= 0) {
      Swal.fire({
        icon: "warning",
        title: "Invalid quantity",
        text: "Please enter a valid positive whole number.",
        confirmButtonColor: "#1D4933",
      });
      return;
    }

    if (
      stockType === "Stock Out" &&
      stockQuantity > selectedProduct.stock
    ) {
      Swal.fire({
        icon: "warning",
        title: "Insufficient stock",
        text: `Available stock is ${selectedProduct.stock}.`,
        confirmButtonColor: "#1D4933",
      });
      return;
    }

    try {
      setSaving(true);

      const response = await api.post("/inventory/update-stock", {
        productId: selectedProduct._id,
        type: stockType,
        quantity: stockQuantity,
        note,
      });

      setShowModal(false);

      await fetchInventory();

      if (showHistory) {
        await fetchHistory();
      }

      Swal.fire({
        icon: "success",
        title: "Stock Updated!",
        text: response.data.message || "Stock updated successfully.",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Stock update failed",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1D4933",
      });
    } finally {
      setSaving(false);
    }
  };

  const getStockStatus = (stock) => {
    const currentStock = Number(stock) || 0;

    if (currentStock === 0) {
      return {
        label: "Out of Stock",
        className: "bg-red-50 text-red-600",
      };
    }

    if (currentStock <= 10) {
      return {
        label: "Low Stock",
        className: "bg-amber-50 text-amber-700",
      };
    }

    return {
      label: "In Stock",
      className: "bg-green-50 text-green-700",
    };
  };

  const getMovementStyle = (type) => {
    if (type === "Stock In") {
      return {
        className: "bg-green-50 text-green-700",
        icon: ArrowDownToLine,
      };
    }

    if (type === "Stock Out") {
      return {
        className: "bg-red-50 text-red-600",
        icon: ArrowUpFromLine,
      };
    }

    return {
      className: "bg-blue-50 text-blue-700",
      icon: SlidersHorizontal,
    };
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const cards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      color: "bg-blue-50 text-blue-600",
      key: "products",
      filter: "all",
    },
    {
      title: "Total Stock Units",
      value: stats.totalStock,
      icon: Boxes,
      color: "bg-green-50 text-green-700",
      key: "stock",
      filter: "all",
    },
    {
      title: "Low Stock",
      value: stats.lowStock,
      icon: AlertTriangle,
      color: "bg-amber-50 text-amber-600",
      key: "low",
      filter: "low",
    },
    {
      title: "Out of Stock",
      value: stats.outOfStock,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
      key: "out",
      filter: "out",
    },
  ];

  return (
    <div className="min-h-screen space-y-6 pb-8">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-[#66806B]">
            Manage your store stock
          </p>

          <h1 className="text-2xl font-bold text-[#1D4933] md:text-3xl">
            Inventory Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor products, stock levels and stock movements.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={fetchInventory}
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
            onClick={openHistory}
            className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4933] px-3 text-sm font-medium text-white transition hover:bg-[#285D40]"
          >
            <History size={16} />
            Stock History
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const isActive = selectedSummary === card.key;

          return (
            <button
              key={card.key}
              onClick={() => {
                setActiveFilter(card.filter);
                setSelectedSummary(card.key);
                setShowHistory(false);
              }}
              className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                isActive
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

      {/* INVENTORY TABLE */}
      {!showHistory && (
        <div className="overflow-hidden rounded-2xl border border-[#E7E8DD] bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#1D4933]">
                Product Stock
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Manage stock for all your products.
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
                placeholder="Search product or SKU..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#4F984D] focus:ring-2 focus:ring-[#4F984D]/10"
              />
            </div>
          </div>

          {/* FILTER TABS */}
          <div className="flex flex-wrap gap-2 px-5 py-4">
            {[
              { label: "All Products", value: "all" },
              { label: "Available", value: "available" },
              { label: "Low Stock", value: "low" },
              { label: "Out of Stock", value: "out" },
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => handleFilterChange(filter.value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeFilter === filter.value && selectedSummary === null
                    ? "bg-[#1D4933] text-white"
                    : activeFilter === filter.value && filter.value === "all"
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
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#F7F8F3]">
                <tr className="text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4 font-semibold">Product</th>
                  <th className="px-5 py-4 font-semibold">SKU</th>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Available Stock</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-14 text-center text-gray-500">
                      Loading inventory...
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-14 text-center">
                      <Package
                        size={38}
                        className="mx-auto mb-3 text-gray-300"
                      />

                      <p className="font-semibold text-gray-600">
                        No products found
                      </p>

                      <p className="mt-1 text-sm text-gray-400">
                        Try changing your search or filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const status = getStockStatus(product.stock);

                    return (
                      <tr
                        key={product._id}
                        className="transition hover:bg-[#FAFBF8]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                              {product.images?.[0] ? (
                                <img
                                  src={product.images[0]}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-gray-400">
                                  <Package size={22} />
                                </div>
                              )}
                            </div>

                            <div>
                              <p className="font-semibold text-gray-800">
                                {product.name}
                              </p>

                              <p className="mt-1 text-xs text-gray-400">
                                {product.brand || "Kurti Cover"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {product.sku || "N/A"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {product.category?.name || "Uncategorized"}
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-lg font-bold text-[#1D4933]">
                            {product.stock}
                          </span>

                          <span className="ml-1 text-xs text-gray-400">
                            units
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
                              onClick={() =>
                                openStockModal(product, "Stock In")
                              }
                              title="Add Stock"
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-700 transition hover:bg-green-100"
                            >
                              <Plus size={18} />
                            </button>

                            <button
                              onClick={() =>
                                openStockModal(product, "Stock Out")
                              }
                              disabled={product.stock === 0}
                              title="Remove Stock"
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Minus size={18} />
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
            Showing {filteredProducts.length} of {products.length} products
          </div>
        </div>
      )}

      {/* STOCK HISTORY */}
      {showHistory && (
        <div className="overflow-hidden rounded-2xl border border-[#E7E8DD] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 p-5">
            <div>
              <h2 className="text-lg font-bold text-[#1D4933]">
                Stock Movement History
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Record of all stock additions and removals.
              </p>
            </div>

            <button
              onClick={() => setShowHistory(false)}
              className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200"
            >
              <X size={16} />
              Close
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-[#F7F8F3]">
                <tr className="text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Movement</th>
                  <th className="px-5 py-4">Quantity</th>
                  <th className="px-5 py-4">Previous Stock</th>
                  <th className="px-5 py-4">New Stock</th>
                  <th className="px-5 py-4">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {historyLoading ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-gray-500">
                      Loading history...
                    </td>
                  </tr>
                ) : history.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-gray-500">
                      No stock history available.
                    </td>
                  </tr>
                ) : (
                  history.map((item) => {
                    const movement = getMovementStyle(item.type);
                    const MovementIcon = movement.icon;

                    return (
                      <tr key={item._id} className="hover:bg-gray-50">
                        <td className="px-5 py-4 font-semibold text-gray-800">
                          {item.product?.name || "Deleted Product"}
                        </td>

                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${movement.className}`}>
                            <MovementIcon size={14} />
                            {item.type}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-bold text-gray-800">
                          {item.quantity}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {item.previousStock}
                        </td>

                        <td className="px-5 py-4 font-semibold text-[#1D4933]">
                          {item.newStock}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {formatDate(item.createdAt)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STOCK UPDATE MODAL */}
      {showModal && selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between bg-[#1D4933] px-6 py-5 text-white">
              <div>
                <h2 className="text-lg font-bold">
                  {stockType === "Stock In" ? "Add Stock" : "Remove Stock"}
                </h2>

                <p className="mt-1 text-xs text-green-100">
                  Update product inventory
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 transition hover:bg-white/10"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleStockUpdate} className="space-y-5 p-6">

              <div className="rounded-xl bg-[#F4F7F1] p-4">
                <p className="text-sm font-semibold text-gray-800">
                  {selectedProduct.name}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  SKU: {selectedProduct.sku || "N/A"}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3">
                  <span className="text-sm text-gray-500">
                    Current Stock
                  </span>

                  <span className="text-xl font-bold text-[#1D4933]">
                    {selectedProduct.stock} units
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Stock Operation
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setStockType("Stock In")}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                      stockType === "Stock In"
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-gray-200 text-gray-500"
                    }`}
                  >
                    <Plus size={17} />
                    Stock In
                  </button>

                  <button
                    type="button"
                    onClick={() => setStockType("Stock Out")}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                      stockType === "Stock Out"
                        ? "border-red-500 bg-red-50 text-red-600"
                        : "border-gray-200 text-gray-500"
                    }`}
                  >
                    <Minus size={17} />
                    Stock Out
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Quantity *
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Enter quantity"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#4F984D] focus:ring-2 focus:ring-[#4F984D]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Note (Optional)
                </label>

                <textarea
                  rows="3"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a note..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#4F984D] focus:ring-2 focus:ring-[#4F984D]/10"
                />
              </div>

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
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-60 ${
                    stockType === "Stock In"
                      ? "bg-[#1D4933] hover:bg-[#285D40]"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {saving ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <CheckCircle size={17} />
                  )}

                  {saving ? "Updating..." : "Update Stock"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
