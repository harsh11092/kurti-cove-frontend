
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Package,
  Boxes,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import { alerts } from "../../utils/alerts";
import api from "../../api/axios";

export default function Products() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [loading, setLoading] = useState(true);

  const [openMenu, setOpenMenu] = useState(null);
  const menuRef = useRef(null);

  const loadProducts = async () => {
    try {
      setLoading(true);

      const response = await api.get("/products");
      const productList = response.data.products || [];

      setProducts(Array.isArray(productList) ? productList : []);
    } catch (error) {
      console.error("Products loading error:", error);
      setProducts([]);

      alerts.error(
        "Loading Failed",
        error.response?.data?.message || "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const toggleMenu = (event, productId) => {
    if (openMenu?.id === productId) {
      setOpenMenu(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    const menuWidth = 180;
    const menuHeight = 160;

    const left = Math.max(
      12,
      Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
    );

    const showAbove = rect.bottom + menuHeight > window.innerHeight - 12;

    setOpenMenu({
      id: productId,
      left,
      top: showAbove ? rect.top - menuHeight : rect.bottom + 6,
    });
  };

  const categories = useMemo(() => {
    const names = products
      .map((product) =>
        typeof product.category === "object"
          ? product.category?.name
          : product.category
      )
      .filter(Boolean);

    return ["All Categories", ...new Set(names)];
  }, [products]);

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    const productCategory =
      typeof product.category === "object"
        ? product.category?.name
        : product.category;

    const matchesSearch =
      (product.name || "").toLowerCase().includes(searchText) ||
      (product.sku || "").toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All Categories" ||
      productCategory === category;

    return matchesSearch && matchesCategory;
  });

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const lowStockCount = products.filter(
    (product) => Number(product.stock || 0) <= 5
  ).length;

  const handleDelete = async (id, name) => {
    setOpenMenu(null);

    const result = await alerts.confirm(
      "Delete Product?",
      `Are you sure you want to delete "${name}"? This action cannot be undone.`
    );

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/products/${id}`);

      setProducts((previous) =>
        previous.filter((product) => product._id !== id)
      );

      await alerts.success(
        "Product Deleted",
        `${name} has been deleted successfully.`
      );
    } catch (error) {
      console.error("Delete product error:", error);

      alerts.error(
        "Delete Failed",
        error.response?.data?.message ||
          "Unable to delete this product. Please try again."
      );
    }
  };

  const getProductStatusClass = (status) => {
    switch (status) {
      case "Active":
        return "bg-[#DDEBD3] text-[#28683F]";
      case "Draft":
        return "bg-[#FCE9C9] text-[#A66516]";
      case "Inactive":
        return "bg-[#F5DEDA] text-[#B44D40]";
      default:
        return "bg-[#EAEAE4] text-[#687166]";
    }
  };

  const summaryCardClass =
    "group flex min-h-[115px] items-center gap-4 rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:border-[#A8C78A] hover:shadow-[0_14px_30px_rgba(40,104,63,0.13)]";

  const iconClass =
    "flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110 group-hover:rotate-3";

  return (
    <div className="w-full space-y-6">
      <style>{`
        @keyframes productFadeUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .product-entry {
          animation: productFadeUp 0.55s ease-out both;
        }

        .product-table-row {
          animation: productFadeUp 0.4s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .product-entry,
          .product-table-row {
            animation: none;
          }
        }
      `}</style>

      {/* PAGE HEADING */}
      <section className="flex flex-wrap items-center justify-between gap-4 product-entry">
        <div>
          <h1 className="font-serif text-[30px] font-bold text-[#173F2D] md:text-[36px]">
            Products
          </h1>

          <p className="mt-1 text-sm text-[#687166]">
            Manage your Kurti Cover product collection.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/products/add")}
          className="flex items-center gap-2 rounded-full bg-[#28683F] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1D4933] hover:shadow-md"
        >
          <Plus size={19} />
          Add Product
        </button>
      </section>

      {/* SUMMARY CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div
          className={`${summaryCardClass} product-entry`}
          style={{ animationDelay: "0ms" }}
        >
          <div className={`${iconClass} bg-[#E1EBD5]`}>
            <Package
              size={26}
              className="text-[#315D40] transition-transform duration-300 group-hover:scale-110"
            />
          </div>

          <div>
            <p className="text-sm text-[#687166]">Total Products</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
              {products.length}
            </h2>
          </div>
        </div>

        <div
          className={`${summaryCardClass} product-entry`}
          style={{ animationDelay: "100ms" }}
        >
          <div className={`${iconClass} bg-[#E1EBD5]`}>
            <Boxes
              size={26}
              className="text-[#315D40] transition-transform duration-300 group-hover:scale-110"
            />
          </div>

          <div>
            <p className="text-sm text-[#687166]">Total Stock</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
              {totalStock}
            </h2>
          </div>
        </div>

        <div
          className={`${summaryCardClass} product-entry`}
          style={{ animationDelay: "200ms" }}
        >
          <div className={`${iconClass} bg-[#FCE9C9]`}>
            <Package
              size={26}
              className="text-[#A66516] transition-transform duration-300 group-hover:scale-110"
            />
          </div>

          <div>
            <p className="text-sm text-[#687166]">Low / Out of Stock</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
              {lowStockCount}
            </h2>
          </div>
        </div>
      </section>

      {/* PRODUCTS TABLE */}
      <section className="overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] shadow-sm product-entry">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE8DE] p-5">
          <div>
            <h2 className="text-xl font-bold text-[#263B2D]">
              All Products
            </h2>

            <p className="mt-1 text-xs text-[#899087]">
              Showing {filteredProducts.length} products
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#899087]"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-full border border-[#E5E3D5] bg-[#FAF9F1] py-2.5 pl-10 pr-4 text-sm text-[#263B2D] outline-none transition focus:border-[#789B61] sm:w-[210px]"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-full border border-[#E5E3D5] bg-[#FAF9F1] px-4 py-2.5 text-sm text-[#263B2D] outline-none transition focus:border-[#789B61]"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="bg-[#E9ECDD] text-[13px] font-semibold text-[#263B2D]">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Stock</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading &&
                filteredProducts.map((product, index) => {
                  const productId = product._id;
                  const productImage = product.images?.[0];

                  const productCategory =
                    typeof product.category === "object"
                      ? product.category?.name
                      : product.category;

                  return (
                    <tr
                      key={productId}
                      style={{ animationDelay: `${index * 35}ms` }}
                      className="product-table-row border-b border-[#EEECE3] transition-all duration-300 hover:bg-[#F1F5EB] last:border-0 cursor-pointer"
                      onClick={() => navigate(`/products/${productId}`)}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E5EBD9] transition-all duration-300 hover:scale-105">
                            {productImage ? (
                              <img
                                src={productImage}
                                alt={product.name}
                                className="h-full w-full object-cover transition-transform duration-300 hover:scale-110"
                              />
                            ) : (
                              <Package
                                size={24}
                                className="text-[#315D40]"
                              />
                            )}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-[#263B2D]">
                              {product.name}
                            </p>

                            {product.sku && (
                              <p className="mt-1 text-xs text-[#899087]">
                                SKU: {product.sku}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#687166]">
                        {productCategory || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#263B2D]">
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#526052]">
                        {Number(product.stock || 0)} pcs
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${getProductStatusClass(
                            product.status
                          )}`}
                        >
                          {product.status || "Draft"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          title="More actions"
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleMenu(event, productId);
                          }}
                          className={`rounded-lg p-2 transition-all duration-200 hover:scale-110 ${
                            openMenu?.id === productId
                              ? "bg-[#E7EEDC] text-[#28683F]"
                              : "text-[#52785B] hover:bg-[#E7EEDC]"
                          }`}
                        >
                          <MoreVertical size={19} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>

          {loading && (
            <div className="py-14 text-center text-sm text-[#687166]">
              Loading products...
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="py-14 text-center">
              <Package
                size={40}
                className="mx-auto mb-3 text-[#A5AE9A]"
              />

              <p className="font-semibold text-[#526052]">
                {products.length === 0
                  ? "No products added yet"
                  : "No products found"}
              </p>

              <p className="mt-1 text-sm text-[#899087]">
                {products.length === 0
                  ? "Click Add Product to add your first product."
                  : "Try another search or category."}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* FLOATING ACTION DROPDOWN */}
      {openMenu &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-[9999] w-[180px] overflow-hidden rounded-xl border border-[#E6E3D5] bg-[#FFFEF8] py-1.5 shadow-xl"
            style={{
              top: `${openMenu.top}px`,
              left: `${openMenu.left}px`,
            }}
          >
            <button
              type="button"
              onClick={() => {
                const productId = openMenu.id;
                setOpenMenu(null);
                navigate(`/products/${productId}`);
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-[#315D40] transition hover:bg-[#E9ECDD]"
            >
              <Eye size={17} />
              View Product
            </button>

            <button
              type="button"
              onClick={() => {
                const id = openMenu.id;
                setOpenMenu(null);
                navigate(`/products/${id}/edit`);
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-[#4F8B50] transition hover:bg-[#E9ECDD]"
            >
              <Pencil size={17} />
              Edit Product
            </button>

            <div className="mx-3 border-t border-[#EEECE3]" />

            <button
              type="button"
              onClick={() => {
                const product = products.find(
                  (item) => item._id === openMenu.id
                );

                if (product) {
                  handleDelete(product._id, product.name);
                }
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-[#C15D50] transition hover:bg-[#F8E6E2]"
            >
              <Trash2 size={17} />
              Delete Product
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
