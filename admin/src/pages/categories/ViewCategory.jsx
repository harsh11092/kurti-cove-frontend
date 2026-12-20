
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Tag,
  CalendarDays,
  FileText,
  Link as LinkIcon,
  ImagePlus,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import api from "../../api/axios";

export default function ViewCategory() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const loadCategory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/categories/${id}`);

        if (!response.data.category) {
          setError("Category not found.");
          return;
        }

        setCategory(response.data.category);
      } catch (err) {
        console.error("View category error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load category details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCategory();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-[#315A40]">
        Loading category details...
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-8 text-center">
        <h2 className="text-xl font-bold text-[#173F2D]">
          {error || "Category not found."}
        </h2>

        <button
          type="button"
          onClick={() => navigate("/categories")}
          className="mt-5 rounded-xl bg-[#315A40] px-5 py-3 text-white"
        >
          Back to Categories
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">

      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">

          <button
            type="button"
            onClick={() => navigate("/categories")}
            className="rounded-xl border border-[#E5E3D5] bg-white p-3 transition hover:bg-[#E5EBDD]"
          >
            <ArrowLeft size={20} className="text-[#315A40]" />
          </button>

          <div>
            <h1 className="font-serif text-2xl font-bold text-[#173F2D] md:text-3xl">
              Category Details
            </h1>

            <p className="mt-1 text-sm text-[#718071]">
              View complete category information.
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={() => navigate(`/categories/${id}/edit`)}
          className="flex items-center gap-2 rounded-full bg-[#28683F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1D4933]"
        >
          <Pencil size={17} />
          Edit Category
        </button>
      </section>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Category Image */}
        <section className="h-fit rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-5 shadow-sm">

          <h2 className="mb-4 text-lg font-semibold text-[#173F2D]">
            Category Image
          </h2>

          {category.image && !imageError ? (
            <img
              src={category.image}
              alt={category.name}
              onError={() => setImageError(true)}
              className="h-64 w-full rounded-xl border border-[#E5E3D5] object-cover"
            />
          ) : (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C8D7BF] bg-[#F5F3E8]">
              <ImagePlus
                size={45}
                className="mb-3 text-[#78977B]"
              />

              <p className="font-medium text-[#315A40]">
                No Image Available
              </p>
            </div>
          )}

          <div className="mt-5 border-t border-[#EAE8DE] pt-4">
            <p className="mb-2 text-sm text-[#899087]">
              Category Status
            </p>

            <span
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                category.isActive
                  ? "bg-[#DDEBD3] text-[#28683F]"
                  : "bg-[#F5DEDA] text-[#B44D40]"
              }`}
            >
              {category.isActive ? (
                <CheckCircle2 size={16} />
              ) : (
                <XCircle size={16} />
              )}

              {category.isActive ? "Active" : "Inactive"}
            </span>
          </div>

        </section>

        {/* Category Information */}
        <section className="space-y-5 rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-6 shadow-sm lg:col-span-2">

          <div className="flex items-center gap-2 border-b border-[#EAE8DE] pb-4">
            <Tag size={21} className="text-[#78977B]" />

            <h2 className="text-lg font-semibold text-[#173F2D]">
              Category Information
            </h2>
          </div>

          {/* Name */}
          <div>
            <p className="mb-2 text-sm text-[#899087]">
              Category Name
            </p>

            <h3 className="text-xl font-bold text-[#173F2D]">
              {category.name || "—"}
            </h3>
          </div>

          {/* Slug */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#899087]">
              <LinkIcon size={15} />
              Category Slug
            </div>

            <p className="break-all rounded-xl bg-[#F5F3E8] p-3 text-sm font-medium text-[#315A40]">
              {category.slug || "—"}
            </p>
          </div>

          {/* Description */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#899087]">
              <FileText size={16} />
              Description
            </div>

            <p className="min-h-24 whitespace-pre-wrap rounded-xl bg-[#F5F3E8] p-4 text-sm leading-7 text-[#526052]">
              {category.description || "No description added."}
            </p>
          </div>

          {/* Created Date */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#EAE8DE] pt-5 sm:grid-cols-2">

            <div>
              <div className="mb-2 flex items-center gap-2 text-sm text-[#899087]">
                <CalendarDays size={16} />
                Created Date
              </div>

              <p className="font-semibold text-[#315A40]">
                {formatDate(category.createdAt)}
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-2 text-sm text-[#899087]">
                <CalendarDays size={16} />
                Last Updated
              </div>

              <p className="font-semibold text-[#315A40]">
                {formatDate(category.updatedAt)}
              </p>
            </div>

          </div>

        </section>

      </div>

    </div>
  );
};