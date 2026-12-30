
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Package,
  IndianRupee,
  Layers3,
  Boxes,
  Tag,
  Palette,
  Ruler,
  ImageIcon,
  Star,
} from "lucide-react";
import { alerts } from "../../utils/alerts";
import api from "../../api/axios";

export default function ProductDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/products/${id}`);

        if (response.data.success) {
          setProduct(response.data.product);
        } else {
          console.error("API error:", response.data.message);
          alerts.error(
            "Loading Failed",
            response.data.message || "Unable to load product details."
          );
        }
      } catch (error) {
        console.error("Product details error:", error);

        alerts.error(
          "Loading Failed",
          error.response?.data?.message ||
            error.message ||
            "Unable to load product details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadProduct();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-10 text-center">
        <Package size={40} className="mx-auto mb-3 text-[#78977B]" />
        <p className="text-sm text-[#718071]">
          Loading product details...
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-8 text-center max-w-md">
          <Package size={45} className="mx-auto mb-3 text-[#78977B]" />

          <h2 className="text-xl font-bold text-[#173F2D]">
            Product Not Found
          </h2>

          <p className="mt-2 text-sm text-[#718071]">
            This product does not exist or has been removed.
          </p>

          <button
            onClick={() => navigate("/products")}
            className="mt-5 rounded-xl bg-[#315A40] px-5 py-3 text-white hover:bg-[#1D4933] transition"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const images = Array.isArray(product.images)
    ? product.images
    : [];

  const categoryName =
    typeof product.category === "object"
      ? product.category?.name
      : product.category;

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/products")}
            className="rounded-xl border border-[#E5E3D5] bg-white p-3 transition hover:bg-[#E5EBDD]"
          >
            <ArrowLeft size={20} className="text-[#315A40]" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-[#173F2D] md:text-3xl">
              Product Details
            </h1>

            <p className="mt-1 text-sm text-[#718071]">
              View complete product information.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate(`/products/${id}/edit`)}
          className="flex items-center gap-2 rounded-xl bg-[#315A40] px-5 py-3 font-semibold text-white transition hover:bg-[#173F2D]"
        >
          <Edit size={17} />
          Edit Product
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Product Images - Left Column */}
        <div className="lg:col-span-1 rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-5 shadow-sm h-fit sticky top-6">

          <div className="flex h-[350px] items-center justify-center overflow-hidden rounded-xl bg-[#E5EBDD]">
            {images.length > 0 ? (
              <img
                src={images[activeImage]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="text-center">
                <ImageIcon
                  size={65}
                  className="mx-auto text-[#78977B]"
                />
                <p className="mt-3 text-sm text-[#718071]">
                  No product image available
                </p>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`h-14 w-14 overflow-hidden rounded-lg border-2 transition flex-shrink-0 ${
                    activeImage === index
                      ? "border-[#315A40]"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="h-full w-full object-cover hover:scale-105 transition"
                  />
                </button>
              ))}
            </div>
          )}

        </div>

        {/* Product Information - Right Columns */}
        <div className="lg:col-span-2 space-y-5">
          
          {/* Basic Info */}
          <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-6 shadow-sm">

            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#78977B]">
                Product Information
              </span>

              <h2 className="mt-2 text-3xl font-bold text-[#173F2D]">
                {product.name}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#E5EBDD] px-3 py-1 text-xs font-semibold text-[#315A40]">
                  {product.status || "Active"}
                </span>

                {product.sku && (
                  <span className="rounded-full bg-[#F5F3E8] px-3 py-1 text-xs text-[#718071]">
                    SKU: {product.sku}
                  </span>
                )}
              </div>
            </div>

            {/* Price Section */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="rounded-lg bg-[#F5F3E8] p-3">
                <p className="text-xs text-[#718071] mb-1">Selling Price</p>
                <p className="text-lg font-bold text-[#173F2D]">
                  ₹{formatPrice(product.price)}
                </p>
              </div>

              <div className="rounded-lg bg-[#F5F3E8] p-3">
                <p className="text-xs text-[#718071] mb-1">MRP</p>
                <p className="text-lg font-bold text-[#173F2D]">
                  ₹{formatPrice(product.mrp)}
                </p>
              </div>

              <div className="rounded-lg bg-[#F5F3E8] p-3">
                <p className="text-xs text-[#718071] mb-1">Stock</p>
                <p className="text-lg font-bold text-[#173F2D]">
                  {product.stock ?? 0} pcs
                </p>
              </div>

              <div className="rounded-lg bg-[#F5F3E8] p-3">
                <p className="text-xs text-[#718071] mb-1">Category</p>
                <p className="text-lg font-bold text-[#173F2D]">
                  {categoryName || "—"}
                </p>
              </div>
            </div>

            {/* Additional Details */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="rounded-lg bg-[#E5EBDD] p-3">
                <Tag size={16} className="text-[#78977B] mb-1" />
                <p className="text-xs text-[#718071]">Brand</p>
                <p className="text-sm font-semibold text-[#173F2D]">
                  {product.brand || "Kurti Cover"}
                </p>
              </div>

              <div className="rounded-lg bg-[#E5EBDD] p-3">
                <Package size={16} className="text-[#78977B] mb-1" />
                <p className="text-xs text-[#718071]">Gender</p>
                <p className="text-sm font-semibold text-[#173F2D]">
                  {product.gender || "—"}
                </p>
              </div>

              <div className="rounded-lg bg-[#E5EBDD] p-3">
                <Boxes size={16} className="text-[#78977B] mb-1" />
                <p className="text-xs text-[#718071]">Total Stock</p>
                <p className="text-sm font-semibold text-[#173F2D]">
                  {product.stock ?? 0}
                </p>
              </div>
            </div>

          </div>

          {/* Description */}
          <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-6 shadow-sm">
            <h3 className="mb-3 font-semibold text-[#173F2D] text-lg">
              Description
            </h3>

            <p className="text-sm leading-7 text-[#718071] whitespace-pre-wrap">
              {product.description ||
                "No description added for this product."}
            </p>
          </div>

          {/* Attributes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <Ruler size={18} className="text-[#78977B]" />
                  <h3 className="font-semibold text-[#173F2D]">
                    Available Sizes
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <span
                      key={size}
                      className="rounded-lg border border-[#E5E3D5] bg-[#F5F3E8] px-3 py-1.5 text-sm font-medium text-[#315A40]"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <Palette size={18} className="text-[#78977B]" />
                  <h3 className="font-semibold text-[#173F2D]">
                    Available Colors
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <span
                      key={color}
                      className="rounded-lg border border-[#E5E3D5] bg-[#F5F3E8] px-3 py-1.5 text-sm text-[#315A40]"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-6 shadow-sm">
              <h3 className="mb-4 font-semibold text-[#173F2D]">
                Product Tags
              </h3>

              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#E5EBDD] px-3 py-1.5 text-xs font-medium text-[#315A40]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Section - if product has reviews data */}
          {product.reviews && product.reviews.length > 0 && (
            <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star size={18} className="text-[#78977B]" />
                  <h3 className="font-semibold text-[#173F2D]">
                    Customer Reviews
                  </h3>
                </div>
                <span className="text-sm text-[#718071]">
                  {product.reviews.length} review{product.reviews.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-3">
                {product.reviews.slice(0, 5).map((review, index) => (
                  <div key={index} className="border-b border-[#E5E3D5] pb-3 last:border-0">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-[#173F2D] text-sm">
                        {review.author || "Anonymous"}
                      </span>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={i < (review.rating || 5) ? "fill-[#FFB800] text-[#FFB800]" : "text-[#E5E3D5]"}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[#718071]">
                      {review.comment || review.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Product ID */}
          <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-4 shadow-sm text-center">
            <p className="break-all text-xs text-[#899087]">
              Product ID: <span className="font-mono">{product._id}</span>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
