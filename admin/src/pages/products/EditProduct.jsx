
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, ImagePlus, X } from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

export default function EditProduct() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const inputClass =
    "w-full rounded-xl border border-[#E5E3D5] bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-[#78977B]/40";

  const labelClass =
    "block text-sm font-medium mb-2 text-[#526052]";

  const arrayToText = (value) => {
    if (Array.isArray(value)) return value.join(", ");
    if (!value) return "";

    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.join(", ") : value;
    } catch {
      return value;
    }
  };

  // Load Product and Categories
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [productResponse, categoryResponse] =
          await Promise.all([
            api.get(`/products/${id}`),
            api.get("/categories"),
          ]);

        const data = productResponse.data.product;
        const categoryData =
          categoryResponse.data.categories || [];

        if (!data) {
          setError("Product not found.");
          return;
        }

        setCategories(categoryData);

        setProduct({
          name: data.name || "",
          sku: data.sku || "",
          category:
            typeof data.category === "object"
              ? data.category?._id || ""
              : data.category || "",
          brand: data.brand || "Kurti Cover",
          gender: data.gender || "",
          description: data.description || "",
          price: data.price ?? "",
          mrp: data.mrp ?? "",
          stock: data.stock ?? 0,
          status: data.status || "Draft",
          date: data.date
            ? new Date(data.date).toISOString().split("T")[0]
            : "",
          sizes: arrayToText(data.sizes),
          colors: arrayToText(data.colors),
          tags: arrayToText(data.tags),
          images: data.images || [],
        });
      } catch (err) {
        console.error("Product loading error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load product."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  // Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Image Selection
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (files.some((file) => !file.type.startsWith("image/"))) {
      Swal.fire({
        icon: "error",
        title: "Invalid Image",
        text: "Please select valid image files.",
        confirmButtonColor: "#315A40",
      });

      e.target.value = "";
      return;
    }

    if (files.length > 5) {
      Swal.fire({
        icon: "warning",
        title: "Maximum 5 Images",
        text: "Please select maximum 5 images.",
        confirmButtonColor: "#315A40",
      });

      e.target.value = "";
      return;
    }

    setNewImages(files);
  };

  // Update Product
  const handleSubmit = async (e, submitStatus) => {
    e.preventDefault();

    if (
      !product.name.trim() ||
      !product.category ||
      product.price === "" ||
      product.mrp === ""
    ) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields",
        text: "Please fill all required fields.",
        confirmButtonColor: "#315A40",
      });
      return;
    }

    if (
      Number(product.price) < 0 ||
      Number(product.mrp) < 0 ||
      Number(product.stock) < 0
    ) {
      Swal.fire({
        icon: "error",
        title: "Invalid Values",
        text: "Price, MRP and stock cannot be negative.",
        confirmButtonColor: "#315A40",
      });
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", product.name.trim());
      formData.append("sku", product.sku);
      formData.append("category", product.category);
      formData.append("brand", product.brand);
      formData.append("gender", product.gender);
      formData.append("description", product.description);
      formData.append("price", product.price);
      formData.append("mrp", product.mrp);
      formData.append("stock", product.stock);
      formData.append("status", submitStatus);
      formData.append("date", product.date);

      formData.append(
        "sizes",
        JSON.stringify(
          product.sizes
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
        )
      );

      formData.append(
        "colors",
        JSON.stringify(
          product.colors
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
        )
      );

      formData.append(
        "tags",
        JSON.stringify(
          product.tags
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
        )
      );

      newImages.forEach((file) => {
        formData.append("images", file);
      });

      await api.put(`/products/${id}`, formData);

      await Swal.fire({
        icon: "success",
        title:
          submitStatus === "Active"
            ? "Product Published!"
            : "Draft Saved!",
        text:
          submitStatus === "Active"
            ? "Product updated and published successfully."
            : "Product updated and saved as draft.",
        confirmButtonColor: "#315A40",
      });

      navigate("/products");
    } catch (err) {
      console.error("Product update error:", err);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          err.response?.data?.message ||
          "Failed to update product. Please try again.",
        confirmButtonColor: "#315A40",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-[#315A40]">
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="bg-[#FFFEF8] rounded-2xl border border-[#E5E3D5] p-8 text-center">
        <h2 className="text-xl font-bold text-[#173F2D]">
          {error || "Product Not Found"}
        </h2>

        <button
          onClick={() => navigate("/products")}
          className="mt-5 px-5 py-3 bg-[#315A40] text-white rounded-xl"
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate(`/products/${id}`)}
          className="p-3 rounded-xl bg-white border border-[#E5E3D5] hover:bg-[#E5EBDD]"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#173F2D]">
            Edit Product
          </h1>

          <p className="text-sm text-[#718071] mt-1">
            Update your product information.
          </p>
        </div>
      </div>

      <form
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        onSubmit={(e) => e.preventDefault()}
      >

        {/* Product Information */}
        <div className="lg:col-span-2 bg-[#FFFEF8] rounded-2xl border border-[#E5E3D5] shadow-sm p-6 space-y-5">

          <h2 className="text-lg font-semibold text-[#173F2D]">
            Product Information
          </h2>

          <div>
            <label className={labelClass}>
              Product Name *
            </label>

            <input
              name="name"
              value={product.name}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className={labelClass}>SKU</label>

              <input
                name="sku"
                value={product.sku}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Category *</label>

              <select
                name="category"
                value={product.category}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select Category</option>

                {categories.map((category) => (
                  <option
                    key={category._id}
                    value={category._id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Brand</label>

              <input
                name="brand"
                value={product.brand}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Gender</label>

              <select
                name="gender"
                value={product.gender}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select Gender</option>
                <option value="Women">Women</option>
                <option value="Men">Men</option>
                <option value="Unisex">Unisex</option>
                <option value="Kids">Kids</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Price (₹) *</label>

              <input
                type="number"
                name="price"
                min="0"
                value={product.price}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>MRP (₹) *</label>

              <input
                type="number"
                name="mrp"
                min="0"
                value={product.mrp}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Stock Quantity
              </label>

              <input
                type="number"
                name="stock"
                min="0"
                value={product.stock}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

          </div>

          <div>
            <label className={labelClass}>
              Product Description
            </label>

            <textarea
              name="description"
              value={product.description}
              onChange={handleChange}
              rows="5"
              className={`${inputClass} resize-none`}
            />
          </div>

          <div>
            <label className={labelClass}>
              Sizes (comma separated)
            </label>

            <input
              name="sizes"
              value={product.sizes}
              onChange={handleChange}
              placeholder="S, M, L, XL"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Colors (comma separated)
            </label>

            <input
              name="colors"
              value={product.colors}
              onChange={handleChange}
              placeholder="Red, Green, Blue"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Tags (comma separated)
            </label>

            <input
              name="tags"
              value={product.tags}
              onChange={handleChange}
              placeholder="Cotton, Printed, Casual"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Product Date</label>

            <input
              type="date"
              name="date"
              value={product.date}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

        </div>

        {/* Image and Publish Section */}
        <div className="bg-[#FFFEF8] rounded-2xl border border-[#E5E3D5] shadow-sm p-6 h-fit">

          <h2 className="text-lg font-semibold text-[#173F2D] mb-4">
            Product Images
          </h2>

          {product.images?.length > 0 && (
            <>
              <p className="text-sm text-[#718071] mb-3">
                Existing Images
              </p>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {product.images.map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`Product ${index + 1}`}
                    className="w-full h-28 object-cover rounded-xl border border-[#E5E3D5]"
                  />
                ))}
              </div>
            </>
          )}

          <label className="flex flex-col items-center justify-center min-h-40 border-2 border-dashed border-[#C8D7BF] rounded-xl cursor-pointer bg-[#F5F3E8] hover:bg-[#E5EBDD] transition p-4 text-center">

            <ImagePlus
              size={38}
              className="text-[#78977B] mb-3"
            />

            <span className="font-medium text-[#315A40]">
              Choose New Images
            </span>

            <span className="text-xs text-[#899087] mt-2">
              PNG, JPG or WEBP · Maximum 5
            </span>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          {newImages.length > 0 && (
            <div className="mt-3 space-y-2">
              {newImages.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between text-xs text-[#526052] bg-[#F5F3E8] p-2 rounded-lg"
                >
                  <span className="truncate">{file.name}</span>

                  <button
                    type="button"
                    onClick={() =>
                      setNewImages((prev) =>
                        prev.filter((_, i) => i !== index)
                      )
                    }
                    className="ml-2 text-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Product Status */}
          <div className="mt-6">
            <label className={labelClass}>
              Product Status
            </label>

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() =>
                  setProduct((prev) => ({
                    ...prev,
                    status: "Active",
                  }))
                }
                className={`py-3 rounded-xl border font-semibold transition ${
                  product.status === "Active"
                    ? "bg-[#315A40] text-white border-[#315A40]"
                    : "bg-white text-[#315A40] border-[#E5E3D5]"
                }`}
              >
                Publish
              </button>

              <button
                type="button"
                onClick={() =>
                  setProduct((prev) => ({
                    ...prev,
                    status: "Draft",
                  }))
                }
                className={`py-3 rounded-xl border font-semibold transition ${
                  product.status === "Draft"
                    ? "bg-[#315A40] text-white border-[#315A40]"
                    : "bg-white text-[#315A40] border-[#E5E3D5]"
                }`}
              >
                Save Draft
              </button>

            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 mt-6">

            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSubmit(e, "Active")}
              className="w-full flex items-center justify-center gap-2 bg-[#315A40] hover:bg-[#173F2D] disabled:opacity-60 text-white rounded-xl py-3 font-semibold transition"
            >
              <Save size={18} />
              {saving ? "Updating..." : "Publish Product"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={(e) => handleSubmit(e, "Draft")}
              className="w-full flex items-center justify-center gap-2 bg-[#E5EBDD] hover:bg-[#D5DFCC] disabled:opacity-60 text-[#315A40] rounded-xl py-3 font-semibold transition"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Draft"}
            </button>

          </div>

        </div>
      </form>
    </div>
  );
}
