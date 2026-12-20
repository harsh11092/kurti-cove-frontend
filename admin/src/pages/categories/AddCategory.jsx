
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  Tag,
  Save,
  CheckCircle2,
  Layers3,
  Link as LinkIcon,
  Upload,
  X,
} from "lucide-react";
import { alerts } from "../../utils/alerts";
import api from "../../api/axios";

const initialForm = {
  name: "",
  slug: "",
  description: "",
  image: "",
  isActive: true,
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

const generateSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export default function AddCategory() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [slugEdited, setSlugEdited] = useState(false);

  const [imagePreview, setImagePreview] = useState("");
  const [imageError, setImageError] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      const updated = {
        ...prev,
        [name]: value,
      };

      if (name === "name" && !slugEdited) {
        updated.slug = generateSlug(value);
      }

      return updated;
    });

    if (name === "image") {
      setImagePreview(value);
      setImageError(false);
    }
  };

  // Computer image upload
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alerts.warning(
        "Invalid File",
        "Please select a valid image file."
      );
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alerts.warning(
        "Image Too Large",
        "Please select an image smaller than 2 MB."
      );
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const imageData = reader.result;

      setForm((prev) => ({
        ...prev,
        image: imageData,
      }));

      setImagePreview(imageData);
      setImageError(false);
    };

    reader.onerror = () => {
      alerts.error(
        "Upload Failed",
        "Unable to read the selected image."
      );
    };

    reader.readAsDataURL(file);
  };

  // Remove image
  const handleRemoveImage = () => {
    setForm((prev) => ({
      ...prev,
      image: "",
    }));

    setImagePreview("");
    setImageError(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alerts.warning(
        "Category name required",
        "Please enter a category name."
      );
      return;
    }

    if (!form.slug.trim()) {
      alerts.warning(
        "Category slug required",
        "Please enter a category slug."
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        slug: generateSlug(form.slug),
        description: form.description.trim(),
        image: form.image.trim(),
        isActive: form.isActive,
      };

      const response = await api.post("/categories", payload);

      await alerts.success(
        "Category Added",
        response.data?.message ||
          `${form.name} has been added successfully.`
      );

      navigate("/categories");
    } catch (error) {
      console.error("Category save error:", error);

      alerts.error(
        "Unable to save category",
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-10">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate("/categories")}
            className="mb-3 flex items-center gap-2 text-sm text-[#778477] hover:text-[#315A40]"
          >
            <ArrowLeft size={16} />
            Back to Categories
          </button>

          <h1 className="text-2xl font-bold text-[#263B2D] md:text-3xl">
            Add New Category
          </h1>

          <p className="mt-2 text-sm text-[#899487]">
            Create and manage your product category details.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#DCE5D8] bg-[#EDF2E9] px-4 py-3 text-sm font-semibold text-[#315A40]">
          <Tag size={19} />
          New Category
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* BASIC INFORMATION */}
        <section className="rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm md:p-7">
          <SectionHeading
            icon={Layers3}
            title="Basic Information"
            subtitle="Enter the main details of your category."
          />

          <div className="grid gap-5 md:grid-cols-2">

            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="name">
                Category Name *
              </label>

              <input
                id="name"
                name="name"
                required
                maxLength={100}
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Designer Kurtis"
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="slug">
                Category Slug *
              </label>

              <input
                id="slug"
                name="slug"
                required
                value={form.slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  handleChange(e);
                }}
                placeholder="designer-kurtis"
                className={inputClass}
              />

              <p className="mt-2 text-xs text-[#929B8E]">
                Automatically generated from category name.
              </p>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="description">
                Category Description
              </label>

              <textarea
                id="description"
                name="description"
                rows={5}
                maxLength={1000}
                value={form.description}
                onChange={handleChange}
                placeholder="Describe this category..."
                className={`${inputClass} resize-y`}
              />

              <p className="mt-1 text-right text-xs text-[#929B8E]">
                {form.description.length}/1000 characters
              </p>
            </div>

          </div>
        </section>

        {/* CATEGORY IMAGE */}
        <section className="rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm md:p-7">
          <SectionHeading
            icon={ImagePlus}
            title="Category Image"
            subtitle="Upload an image or paste an image URL."
          />

          <div className="grid gap-6 md:grid-cols-2">

            {/* UPLOAD */}
            <div>
              <label className={labelClass}>
                Upload From Computer
              </label>

              <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C9D7C5] bg-[#F8FAF5] p-5 text-center hover:bg-[#EDF2E9]">
                <Upload size={28} className="mb-3 text-[#315A40]" />

                <span className="text-sm font-semibold text-[#354A38]">
                  Choose Image
                </span>

                <span className="mt-2 text-xs text-[#899487]">
                  JPG, PNG, WEBP · Maximum 2 MB
                </span>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* IMAGE URL */}
            <div>
              <label className={labelClass} htmlFor="image">
                Or Paste Image URL
              </label>

              <div className="relative">
                <LinkIcon
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#899487]"
                />

                <input
                  id="image"
                  name="image"
                  type="url"
                  value={
                    form.image.startsWith("data:")
                      ? ""
                      : form.image
                  }
                  onChange={handleChange}
                  placeholder="https://example.com/category.jpg"
                  className={`${inputClass} pl-11`}
                />
              </div>

              <p className="mt-2 text-xs text-[#929B8E]">
                Paste a direct, publicly accessible image URL.
              </p>
            </div>

          </div>

          {/* PREVIEW */}
          <div className="mt-6">
            <label className={labelClass}>
              Image Preview
            </label>

            {imagePreview && !imageError ? (
              <div className="relative flex min-h-40 items-center justify-center overflow-hidden rounded-xl border border-[#DCE4D8] bg-[#F7F8F3] p-3">

                <img
                  key={imagePreview}
                  src={imagePreview}
                  alt="Category preview"
                  className="max-h-64 w-full object-contain"
                  onLoad={() => setImageError(false)}
                  onError={() => setImageError(true)}
                />

                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-red-600 shadow hover:bg-red-50"
                >
                  <X size={14} />
                  Remove Image
                </button>

              </div>
            ) : (
              <div className="flex min-h-32 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C9D7C5] bg-[#F8FAF5] text-[#899487]">
                <ImagePlus size={28} className="mb-2" />

                <p className="text-xs">
                  {imageError
                    ? "Image failed to load. Please select another image."
                    : "Category image preview will appear here."}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* CATEGORY STATUS */}
        <section className="rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm md:p-7">
          <SectionHeading
            icon={CheckCircle2}
            title="Category Status"
            subtitle="Control the visibility of this category."
          />

          <div className="max-w-xl">
            <label className={labelClass} htmlFor="isActive">
              Status
            </label>

            <select
              id="isActive"
              value={String(form.isActive)}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  isActive: e.target.value === "true",
                }))
              }
              className={inputClass}
            >
              <option value="true">
                Active - Available in store
              </option>

              <option value="false">
                Inactive - Hidden from store
              </option>
            </select>
          </div>
        </section>

        {/* FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5EADF] bg-white p-5 shadow-sm">

          <p className="text-xs text-[#899487]">
            * Required fields must be completed.
          </p>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              disabled={saving}
              onClick={() => navigate("/categories")}
              className="rounded-xl border border-[#DCE4D8] px-5 py-3 text-sm font-semibold text-[#526052] hover:bg-[#F5F7F1] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-[#315A40] px-6 py-3 text-sm font-semibold text-white hover:bg-[#244630] disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Category"}
            </button>

          </div>
        </div>

      </form>
    </div>
  );
}
