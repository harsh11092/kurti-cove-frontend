
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  ImagePlus,
  Tag,
  Link as LinkIcon,
  Upload,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../../api/axios";

export default function EditCategory() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [category, setCategory] = useState({
    name: "",
    slug: "",
    description: "",
    image: "",
    isActive: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const inputClass =
    "w-full rounded-xl border border-[#E5E3D5] bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-[#78977B]/40";

  const labelClass =
    "block text-sm font-medium mb-2 text-[#526052]";

  // Load Category
  useEffect(() => {
    const loadCategory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/categories/${id}`);
        const data = response.data.category;

        if (!data) {
          setError("Category not found.");
          return;
        }

        setCategory({
          name: data.name || "",
          slug: data.slug || "",
          description: data.description || "",
          image: data.image || "",
          isActive: data.isActive ?? true,
        });

        setImagePreview(data.image || "");
        setImageFile(null);
        setImageError(false);
      } catch (err) {
        console.error("Category loading error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load category."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCategory();
  }, [id]);

  // Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setCategory((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "image") {
      setImagePreview(value);
      setImageFile(null);
      setImageError(false);
    }
  };

  // Select Image
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Image",
        text: "Please select a JPG, PNG or WEBP image.",
        confirmButtonColor: "#315A40",
      });

      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      Swal.fire({
        icon: "warning",
        title: "Image Too Large",
        text: "Please select an image smaller than 2MB.",
        confirmButtonColor: "#315A40",
      });

      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));

    setCategory((prev) => ({
      ...prev,
      image: "",
    }));

    setImageError(false);
  };

  // Remove Image
  const handleRemoveImage = () => {
    setCategory((prev) => ({
      ...prev,
      image: "",
    }));

    setImageFile(null);
    setImagePreview("");
    setImageError(false);
  };

  // Update Category
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!category.name.trim() || !category.slug.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields",
        text: "Category name and slug are required.",
        confirmButtonColor: "#315A40",
      });
      return;
    }

    try {
      setSaving(true);

      const payload = new FormData();

      payload.append("name", category.name.trim());
      payload.append("slug", category.slug.trim());
      payload.append("description", category.description.trim());
      payload.append("image", category.image.trim());
      payload.append("isActive", String(category.isActive));

      if (imageFile) {
        payload.set("image", imageFile);
      }

      await api.put(`/categories/${id}`, payload);

      await Swal.fire({
        icon: "success",
        title: "Category Updated!",
        text: "Category updated successfully.",
        confirmButtonColor: "#315A40",
      });

      navigate("/categories");
    } catch (err) {
      console.error("Category update error:", err);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          err.response?.data?.message ||
          "Failed to update category. Please try again.",
        confirmButtonColor: "#315A40",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-[#315A40]">
        Loading category details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#FFFEF8] rounded-2xl border border-[#E5E3D5] p-8 text-center">
        <h2 className="text-xl font-bold text-[#173F2D]">
          {error}
        </h2>

        <button
          onClick={() => navigate("/categories")}
          className="mt-5 px-5 py-3 bg-[#315A40] text-white rounded-xl"
        >
          Back to Categories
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
          onClick={() => navigate("/categories")}
          className="p-3 rounded-xl bg-white border border-[#E5E3D5] hover:bg-[#E5EBDD]"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#173F2D]">
            Edit Category
          </h1>

          <p className="text-sm text-[#718071] mt-1">
            Update your category information.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Category Information */}
        <div className="lg:col-span-2 bg-[#FFFEF8] rounded-2xl border border-[#E5E3D5] shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Tag size={20} className="text-[#78977B]" />

            <h2 className="text-lg font-semibold text-[#173F2D]">
              Category Information
            </h2>
          </div>

          <div>
            <label className={labelClass}>
              Category Name *
            </label>

            <input
              type="text"
              name="name"
              value={category.name}
              onChange={handleChange}
              placeholder="Enter category name"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Category Slug *
            </label>

            <input
              type="text"
              name="slug"
              value={category.slug}
              onChange={handleChange}
              placeholder="category-slug"
              required
              className={inputClass}
            />

            <p className="text-xs text-[#899087] mt-2">
              Slug should be unique and use lowercase letters and hyphens.
            </p>
          </div>

          <div>
            <label className={labelClass}>
              Category Description
            </label>

            <textarea
              name="description"
              value={category.description}
              onChange={handleChange}
              rows="5"
              placeholder="Write category description..."
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Image URL */}
          <div>
            <label className={labelClass}>
              Category Image URL
            </label>

            <div className="relative">
              <LinkIcon
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#78977B]"
              />

              <input
                type="url"
                name="image"
                value={category.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          {/* Computer Upload */}
          <div>
            <label className={labelClass}>
              Upload Image From Computer
            </label>

            <label className="flex items-center justify-center gap-3 w-full p-5 border-2 border-dashed border-[#C8D7BF] rounded-xl bg-[#F5F3E8] cursor-pointer hover:bg-[#E5EBDD] transition">
              <Upload size={22} className="text-[#315A40]" />

              <span className="font-medium text-[#315A40]">
                Choose Image
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            <p className="text-xs text-[#899087] mt-2">
              JPG, PNG, WEBP supported. Maximum size 2MB.
            </p>
          </div>
        </div>

        {/* Image and Status */}
        <div className="bg-[#FFFEF8] rounded-2xl border border-[#E5E3D5] shadow-sm p-6 h-fit">
          <h2 className="text-lg font-semibold text-[#173F2D] mb-4">
            Category Preview
          </h2>

          {imagePreview && !imageError ? (
            <div className="relative">
              <img
                key={imagePreview}
                src={imagePreview}
                alt={category.name || "Category"}
                className="w-full h-44 object-cover rounded-xl border border-[#E5E3D5]"
                onLoad={() => setImageError(false)}
                onError={() => setImageError(true)}
              />

              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 p-2 bg-white text-red-600 rounded-lg shadow hover:bg-red-50"
                title="Remove Image"
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center min-h-40 border-2 border-dashed border-[#C8D7BF] rounded-xl bg-[#F5F3E8] p-4 text-center">
              <ImagePlus
                size={38}
                className="text-[#78977B] mb-3"
              />

              <span className="font-medium text-[#315A40]">
                {imageError ? "Image could not load" : "No Category Image"}
              </span>

              <span className="text-xs text-[#899087] mt-2">
                Upload an image or enter a valid image URL.
              </span>
            </div>
          )}

          {/* Category Status */}
          <div className="mt-6">
            <label className={labelClass}>
              Category Status
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setCategory((prev) => ({
                    ...prev,
                    isActive: true,
                  }))
                }
                className={`py-3 rounded-xl border font-semibold transition ${
                  category.isActive
                    ? "bg-[#315A40] text-white border-[#315A40]"
                    : "bg-white text-[#315A40] border-[#E5E3D5]"
                }`}
              >
                Active
              </button>

              <button
                type="button"
                onClick={() =>
                  setCategory((prev) => ({
                    ...prev,
                    isActive: false,
                  }))
                }
                className={`py-3 rounded-xl border font-semibold transition ${
                  !category.isActive
                    ? "bg-[#315A40] text-white border-[#315A40]"
                    : "bg-white text-[#315A40] border-[#E5E3D5]"
                }`}
              >
                Inactive
              </button>
            </div>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-[#315A40] hover:bg-[#173F2D] disabled:opacity-60 text-white rounded-xl py-3 font-semibold transition mt-6"
          >
            <Save size={18} />
            {saving ? "Updating..." : "Update Category"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/categories")}
            disabled={saving}
            className="w-full bg-[#E5EBDD] hover:bg-[#D5DFCC] text-[#315A40] rounded-xl py-3 font-semibold transition mt-3"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
