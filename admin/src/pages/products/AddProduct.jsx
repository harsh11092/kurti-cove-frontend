
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  X,
  Package,
  Save,
  CheckCircle2,
  Tag,
  IndianRupee,
  Boxes,
  Plus,
} from "lucide-react";
import { alerts } from "../../utils/alerts";
import api from "../../api/axios";

const initialForm = {
  name: "",
  sku: "",
  category: "",
  brand: "Kurti Cover",
  gender: "Female",
  description: "",
  price: "",
  mrp: "",
  stock: "",
  sizes: ["S", "M", "L", "XL"],
  colors: [],
  colorInput: "",
  tags: [],
  tagInput: "",
  date: new Date().toISOString().slice(0, 10),
  status: "Active",
};

const inputClass =
  "w-full rounded-xl border border-[#DCE4D8] bg-[#FFFEFA] px-4 py-3 text-sm text-[#263B2D] outline-none transition placeholder:text-[#A2AA9F] focus:border-[#66866A] focus:ring-2 focus:ring-[#66866A]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#354A38]";

function SectionHeading({ icon: Icon, title, subtitle }) {
  return (
    <div className="mb-6 flex items-start gap-3 border-b border-[#EDF0E9] pb-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF0E5] text-[#315A40]">
        <Icon size={20} />
      </div>
      <div>
        <h2 className="text-base font-bold text-[#263B2D]">{title}</h2>
        <p className="mt-1 text-xs text-[#899487]">{subtitle}</p>
      </div>
    </div>
  );
}

export default function AddProduct() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(true);

  // Fetch categories from MongoDB
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");

        const categoryList = response.data.categories || [];

        setCategories(categoryList);

        if (categoryList.length > 0) {
          setForm((prev) => ({
            ...prev,
            category: categoryList[0]._id,
          }));
        }
      } catch (error) {
        console.error("Category fetch error:", error);

        alerts.error(
          "Unable to load categories",
          error.response?.data?.message ||
            "Please check your backend connection."
        );
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const discount =
    Number(form.mrp) > 0 && Number(form.price) >= 0
      ? Math.max(
          0,
          Math.round(
            ((Number(form.mrp) - Number(form.price)) /
              Number(form.mrp)) *
              100
          )
        )
      : 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Select actual image files and create local previews
  const handleImages = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";

    if (!selectedFiles.length) return;

    const remaining = 5 - images.length;

    if (remaining <= 0) {
      alerts.warning(
        "Image limit reached",
        "Maximum 5 images are allowed."
      );
      return;
    }

    const validFiles = selectedFiles.filter((file) => {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ) {
        alerts.warning(
          "Invalid image",
          `${file.name}: Only JPG, PNG and WEBP images are allowed.`
        );
        return false;
      }

      if (file.size > 2 * 1024 * 1024) {
        alerts.warning(
          "Image too large",
          `${file.name}: Image must be smaller than 2MB.`
        );
        return false;
      }

      return true;
    });

    const filesToAdd = validFiles.slice(0, remaining);

    if (validFiles.length > remaining) {
      alerts.info(
        "Only 5 images allowed",
        `You can add ${remaining} more image(s).`
      );
    }

    const newImages = filesToAdd.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImages].slice(0, 5));
  };

  const removeImage = (index) => {
    setImages((prev) => {
      const imageToRemove = prev[index];

      if (imageToRemove?.preview) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      return prev.filter((_, i) => i !== index);
    });
  };

  const addListItem = (field, inputField) => {
    const value = form[inputField].trim();

    if (!value) return;

    if (
      form[field].some(
        (item) => item.toLowerCase() === value.toLowerCase()
      )
    ) {
      alerts.info("Already added", `${value} is already in the list.`);
      return;
    }

    setForm((prev) => ({
      ...prev,
      [field]: [...prev[field], value],
      [inputField]: "",
    }));
  };

  const removeListItem = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((item) => item !== value),
    }));
  };

  // Save product to MongoDB and upload images through backend to Cloudinary
  const saveProduct = async (saveStatus) => {
    if (!form.name.trim()) {
      alerts.warning(
        "Product name required",
        "Please enter a product name."
      );
      return;
    }

    if (!form.category) {
      alerts.warning(
        "Category required",
        "Please select a product category."
      );
      return;
    }

    if (form.price === "" || Number(form.price) < 0) {
      alerts.warning(
        "Invalid selling price",
        "Please enter a valid price."
      );
      return;
    }

    if (form.mrp === "" || Number(form.mrp) < 0) {
      alerts.warning(
        "Invalid MRP",
        "Please enter the product MRP."
      );
      return;
    }

    if (Number(form.price) > Number(form.mrp)) {
      alerts.warning(
        "Check your pricing",
        "Selling price cannot be greater than MRP."
      );
      return;
    }

    if (
      form.stock === "" ||
      Number(form.stock) < 0 ||
      !Number.isInteger(Number(form.stock))
    ) {
      alerts.warning(
        "Invalid stock",
        "Please enter a valid whole-number stock quantity."
      );
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();

      formData.append("name", form.name.trim());

      formData.append(
        "sku",
        form.sku.trim() ||
          `KC-${Date.now().toString().slice(-6)}`
      );

      // MongoDB Category ObjectId
      formData.append("category", form.category);

      formData.append("brand", form.brand.trim());
      formData.append("gender", form.gender);
      formData.append("description", form.description.trim());

      formData.append("price", String(Number(form.price)));
      formData.append("mrp", String(Number(form.mrp)));
      formData.append("stock", String(Number(form.stock)));

      formData.append("sizes", JSON.stringify(form.sizes));
      formData.append("colors", JSON.stringify(form.colors));
      formData.append("tags", JSON.stringify(form.tags));

      formData.append("date", form.date);
      formData.append("status", saveStatus);

      // Actual image files, not Base64
      images.forEach((image) => {
        formData.append("images", image.file);
      });

      const response = await api.post("/products", formData);

      // Release local preview URLs after successful upload
      images.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });

      await alerts.success(
        saveStatus === "Draft"
          ? "Draft saved successfully!"
          : "Product added successfully!",
        response.data?.message ||
          `${form.name} has been saved to your products.`
      );

      navigate("/products");
    } catch (error) {
      console.error("Product save error:", error);

      alerts.error(
        "Unable to save product",
        error.response?.data?.message ||
          error.message ||
          "Something went wrong while saving. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const saveStatus =
      e.nativeEvent.submitter?.value || "Active";

    saveProduct(saveStatus);
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-10">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="mb-3 flex items-center gap-2 text-sm text-[#778477] transition hover:text-[#315A40]"
          >
            <ArrowLeft size={16} />
            Back to Products
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-[#263B2D] md:text-3xl">
            Add New Product
          </h1>

          <p className="mt-2 text-sm text-[#899487]">
            Create and manage your store product details.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#DCE5D8] bg-[#EDF2E9] px-4 py-3 text-sm font-semibold text-[#315A40]">
          <Package size={19} />
          New Product
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* IMAGE GALLERY */}
        <section className="rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm md:p-7">
          <SectionHeading
            icon={ImagePlus}
            title="Product Images"
            subtitle="Upload up to 5 high-quality images of your product."
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {images.map((image, index) => (
              <div
                key={`${index}-${image.file.name}`}
                className="group relative aspect-square overflow-hidden rounded-xl border border-[#E1E7DD] bg-[#F7F8F3]"
              >
                <img
                  src={image.preview}
                  alt={`Product image ${index + 1}`}
                  className="h-full w-full object-cover"
                />

                {index === 0 && (
                  <span className="absolute bottom-2 left-2 rounded-md bg-[#315A40] px-2 py-1 text-[10px] font-semibold text-white">
                    Main Image
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  aria-label="Remove image"
                  className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-500 shadow-md transition hover:bg-red-50"
                >
                  <X size={15} />
                </button>
              </div>
            ))}

            {images.length < 5 && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C9D7C5] bg-[#F8FAF5] text-center transition hover:border-[#66866A] hover:bg-[#F0F5EC]">
                <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[#E7EEE2] text-[#52785B]">
                  <Plus size={23} />
                </div>
                <span className="text-xs font-semibold text-[#526A53]">
                  Add Images
                </span>
                <span className="mt-1 text-[10px] text-[#98A194]">
                  {images.length}/5 uploaded
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImages}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <p className="mt-4 text-xs text-[#929B8E]">
            JPG, PNG or WEBP · Maximum 2MB per image. First image will be the main product image.
          </p>
        </section>

        {/* BASIC INFORMATION */}
        <section className="rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm md:p-7">
          <SectionHeading
            icon={Package}
            title="Basic Information"
            subtitle="Enter the main details of your product."
          />

          <div className="grid gap-5 md:grid-cols-2">

            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="name">
                Product Name *
              </label>
              <input
                id="name"
                name="name"
                required
                maxLength={120}
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Floral Printed Cotton Kurti"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="sku">
                SKU / Product Code
              </label>
              <input
                id="sku"
                name="sku"
                value={form.sku}
                onChange={handleChange}
                placeholder="Example: KC-KUR-001"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="category">
                Category *
              </label>
              <select
                id="category"
                name="category"
                required
                value={form.category}
                onChange={handleChange}
                disabled={categoryLoading || categories.length === 0}
                className={inputClass}
              >
                {categoryLoading ? (
                  <option value="">Loading categories...</option>
                ) : categories.length === 0 ? (
                  <option value="">
                    No categories available
                  </option>
                ) : (
                  categories.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))
                )}
              </select>

              {!categoryLoading && categories.length === 0 && (
                <p className="mt-2 text-xs text-red-500">
                  Please create a category before adding a product.
                </p>
              )}
            </div>

            <div>
              <label className={labelClass} htmlFor="brand">
                Brand
              </label>
              <input
                id="brand"
                name="brand"
                value={form.brand}
                onChange={handleChange}
                placeholder="Enter brand name"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="gender">
                Gender
              </label>
              <select
                id="gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Unisex">Unisex</option>
                <option value="Kids">Kids</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="description">
                Product Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={5}
                maxLength={1500}
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the fabric, design, features and other product details..."
                className={`${inputClass} resize-y`}
              />
              <p className="mt-1 text-right text-xs text-[#929B8E]">
                {form.description.length}/1500 characters
              </p>
            </div>
          </div>
        </section>

        {/* PRICE AND INVENTORY */}
        <section className="rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm md:p-7">
          <SectionHeading
            icon={IndianRupee}
            title="Pricing & Inventory"
            subtitle="Set product prices and manage available stock."
          />

          <div className="grid gap-5 md:grid-cols-3">

            <div>
              <label className={labelClass} htmlFor="mrp">
                MRP (₹) *
              </label>
              <input
                id="mrp"
                name="mrp"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.mrp}
                onChange={handleChange}
                placeholder="999"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="price">
                Selling Price (₹) *
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={handleChange}
                placeholder="799"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Discount
              </label>
              <div className="flex min-h-11.5 items-center rounded-xl border border-[#DCE4D8] bg-[#F4F7F0] px-4 text-sm font-bold text-[#315A40]">
                {discount}% OFF
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="stock">
                Stock Quantity *
              </label>
              <input
                id="stock"
                name="stock"
                type="number"
                min="0"
                step="1"
                required
                value={form.stock}
                onChange={handleChange}
                placeholder="Enter available quantity"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Stock Status
              </label>
              <div className="flex min-h-11.5 items-center gap-2 rounded-xl border border-[#DCE4D8] bg-[#F8FAF5] px-4 text-sm font-semibold text-[#526A53]">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    Number(form.stock) === 0
                      ? "bg-red-500"
                      : Number(form.stock) <= 5
                        ? "bg-amber-500"
                        : "bg-green-600"
                  }`}
                />
                {form.stock === ""
                  ? "Enter stock"
                  : Number(form.stock) === 0
                    ? "Out of Stock"
                    : Number(form.stock) <= 5
                      ? "Low Stock"
                      : "In Stock"}
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="date">
                Product Date
              </label>
              <input
                id="date"
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* VARIANTS */}
        <section className="rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm md:p-7">
          <SectionHeading
            icon={Boxes}
            title="Product Variants"
            subtitle="Add the available sizes and colours."
          />

          <div className="grid gap-7 md:grid-cols-2">

            {/* SIZES */}
            <div>
              <label className={labelClass}>Available Sizes</label>

              <div className="flex flex-wrap gap-2">
                {["XS", "S", "M", "L", "XL", "XXL", "Free Size"].map((size) => {
                  const selected = form.sizes.includes(size);

                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          sizes: selected
                            ? prev.sizes.filter((item) => item !== size)
                            : [...prev.sizes, size],
                        }))
                      }
                      className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                        selected
                          ? "border-[#315A40] bg-[#315A40] text-white"
                          : "border-[#DCE4D8] bg-white text-[#526052] hover:border-[#789477]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-xs text-[#929B8E]">
                Selected: {form.sizes.length} size(s)
              </p>
            </div>

            {/* COLOURS */}
            <div>
              <label className={labelClass}>Available Colours</label>

              <div className="flex gap-2">
                <input
                  value={form.colorInput}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      colorInput: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addListItem("colors", "colorInput");
                    }
                  }}
                  placeholder="Example: Green"
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => addListItem("colors", "colorInput")}
                  className="shrink-0 rounded-xl bg-[#315A40] px-4 text-white transition hover:bg-[#244630]"
                >
                  <Plus size={19} />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {form.colors.map((color) => (
                  <span
                    key={color}
                    className="flex items-center gap-2 rounded-lg bg-[#EDF2E9] px-3 py-2 text-xs font-medium text-[#315A40]"
                  >
                    {color}
                    <button
                      type="button"
                      onClick={() => removeListItem("colors", color)}
                      aria-label={`Remove ${color}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* TAGS AND STATUS */}
        <section className="rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm md:p-7">
          <SectionHeading
            icon={Tag}
            title="Tags & Product Status"
            subtitle="Organise your product and control its visibility."
          />

          <div className="grid gap-6 md:grid-cols-2">

            <div>
              <label className={labelClass}>Product Tags</label>

              <div className="flex gap-2">
                <input
                  value={form.tagInput}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      tagInput: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addListItem("tags", "tagInput");
                    }
                  }}
                  placeholder="Example: New Arrival"
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => addListItem("tags", "tagInput")}
                  className="shrink-0 rounded-xl bg-[#315A40] px-4 text-white transition hover:bg-[#244630]"
                >
                  <Plus size={19} />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {form.tags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-2 rounded-lg bg-[#F4EFE4] px-3 py-2 text-xs font-medium text-[#796343]"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeListItem("tags", tag)}
                      aria-label={`Remove ${tag}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="status">
                Product Status
              </label>

              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Active">
                  Active - Visible in store
                </option>
                <option value="Draft">
                  Draft - Save for later
                </option>
                <option value="Inactive">
                  Inactive - Hidden from store
                </option>
              </select>

              <p className="mt-2 text-xs text-[#929B8E]">
                Products with zero stock will automatically show Out of Stock.
              </p>
            </div>
          </div>
        </section>

        {/* FOOTER ACTIONS */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm">
          <p className="text-xs text-[#899487]">
            * Required fields must be completed.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => navigate("/products")}
              className="rounded-xl border border-[#DCE4D8] px-5 py-3 text-sm font-semibold text-[#526052] transition hover:bg-[#F5F7F1] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              value="Draft"
              disabled={saving || categoryLoading || categories.length === 0}
              className="flex items-center gap-2 rounded-xl border border-[#52785B] px-5 py-3 text-sm font-semibold text-[#315A40] transition hover:bg-[#EFF4EB] disabled:opacity-50"
            >
              <Save size={17} />
              Save Draft
            </button>

            <button
              type="submit"
              value="Active"
              disabled={saving || categoryLoading || categories.length === 0}
              className="flex items-center gap-2 rounded-xl bg-[#315A40] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244630] disabled:opacity-50"
            >
              <CheckCircle2 size={17} />
              {saving ? "Saving..." : "Publish Product"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
