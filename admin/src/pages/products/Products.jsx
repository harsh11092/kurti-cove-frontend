
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Package,
  Pencil,
  Trash2,
  Eye,
  Boxes,
} from "lucide-react";
import { alerts } from "../../utils/alerts";
import api from "../../api/axios";

export default function Products() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [loading, setLoading] = useState(true);

  // Load products from MongoDB through backend API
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

  // Get category names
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

  // Search and category filtering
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

  return (
    <div className="w-full space-y-6">
      {/* Page Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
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
          className="flex items-center gap-2 rounded-full bg-[#28683F] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1D4933] hover:shadow-md"
        >
          <Plus size={19} />
          Add Product
        </button>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="flex min-h-[115px] items-center gap-4 rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E1EBD5]">
            <Package size={26} className="text-[#315D40]" />
          </div>

          <div>
            <p className="text-sm text-[#687166]">Total Products</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
              {products.length}
            </h2>
          </div>
        </div>

        <div className="flex min-h-[115px] items-center gap-4 rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E1EBD5]">
            <Boxes size={26} className="text-[#315D40]" />
          </div>

          <div>
            <p className="text-sm text-[#687166]">Total Stock</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
              {totalStock}
            </h2>
          </div>
        </div>

        <div className="flex min-h-[115px] items-center gap-4 rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] p-5 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FCE9C9]">
            <Package size={26} className="text-[#A66516]" />
          </div>

          <div>
            <p className="text-sm text-[#687166]">Low / Out of Stock</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#173F2D]">
              {lowStockCount}
            </h2>
          </div>
        </div>
      </section>

      {/* Products Table */}
      <section className="overflow-hidden rounded-2xl border border-[#E6E3D5] bg-[#FFFEF8] shadow-sm">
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
              className="rounded-full border border-[#E5E3D5] bg-[#FAF9F1] px-4 py-2.5 text-sm text-[#263B2D] outline-none focus:border-[#789B61]"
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
                filteredProducts.map((product) => {
                  const productId = product._id;
                  const productImage = product.images?.[0];

                  const productCategory =
                    typeof product.category === "object"
                      ? product.category?.name
                      : product.category;

                  return (
                    <tr
                      key={productId}
                      className="border-b border-[#EEECE3] transition hover:bg-[#F8F8F0] last:border-0"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E5EBD9]">
                            {productImage ? (
                              <img
                                src={productImage}
                                alt={product.name}
                                className="h-full w-full object-cover"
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
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            title="View product"
                            onClick={() =>
                              navigate(`/products/${productId}`)
                            }
                            className="rounded-lg p-2 text-[#52785B] transition hover:bg-[#E7EEDC]"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit product"
                            onClick={() =>
                              navigate(`/products/${productId}/edit`)
                            }
                            className="rounded-lg p-2 text-[#4F8B50] transition hover:bg-[#E7EEDC]"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete product"
                            onClick={() =>
                              handleDelete(productId, product.name)
                            }
                            className="rounded-lg p-2 text-[#C15D50] transition hover:bg-[#F8E6E2]"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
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
    </div>
  );
}
