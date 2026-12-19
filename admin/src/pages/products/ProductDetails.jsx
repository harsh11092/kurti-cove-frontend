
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

        setProduct(response.data.product);
      } catch (error) {
        console.error("Product details error:", error);

        alerts.error(
          "Loading Failed",
          error.response?.data?.message ||
            "Unable to load product details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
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
      <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-8 text-center">
        <Package size={45} className="mx-auto mb-3 text-[#78977B]" />

        <h2 className="text-xl font-bold text-[#173F2D]">
          Product Not Found
        </h2>

        <p className="mt-2 text-sm text-[#718071]">
          This product does not exist or has been removed.
        </p>

        <button
          onClick={() => navigate("/products")}
          className="mt-5 rounded-xl bg-[#315A40] px-5 py-3 text-white"
        >
          Back to Products
        </button>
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

  const InfoCard = ({ icon: Icon, label, value }) => (
    <div className="rounded-xl bg-[#F5F3E8] p-4">
      <Icon size={20} className="text-[#78977B]" />

      <p className="mt-3 text-xs text-[#718071]">{label}</p>

      <p className="mt-1 font-semibold text-[#173F2D]">
        {value ?? "—"}
      </p>
    </div>
  );

  return (
    <div className="space-y-6">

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

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Product Images */}
        <div className="rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-5 shadow-sm">

          <div className="flex h-[400px] items-center justify-center overflow-hidden rounded-xl bg-[#E5EBDD]">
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
            <div className="mt-4 flex flex-wrap gap-3">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 transition ${
                    activeImage === index
                      ? "border-[#315A40]"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

        </div>

        {/* Product Information */}
        <div className="space-y-6 rounded-2xl border border-[#E5E3D5] bg-[#FFFEF8] p-6 shadow-sm">

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#78977B]">
              Product Information
            </span>

            <h2 className="mt-2 text-2xl font-bold text-[#173F2D]">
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

          {/* Price */}
          <div className="grid grid-cols-2 gap-4">
            <InfoCard
              icon={IndianRupee}
              label="Selling Price"
              value={`₹${formatPrice(product.price)}`}
            />

            <InfoCard
              icon={IndianRupee}
              label="MRP"
              value={`₹${formatPrice(product.mrp)}`}
            />

            <InfoCard
              icon={Layers3}
              label="Category"
              value={categoryName || "—"}
            />

            <InfoCard
              icon={Boxes}
              label="Stock Quantity"
              value={`${product.stock ?? 0} pcs`}
            />

            <InfoCard
              icon={Tag}
              label="Brand"
              value={product.brand || "Kurti Cover"}
            />

            <InfoCard
              icon={Package}
              label="Gender"
              value={product.gender || "—"}
            />
          </div>

          {/* Description */}
          <div>
            <h3 className="mb-2 font-semibold text-[#173F2D]">
              Product Description
            </h3>

            <p className="text-sm leading-7 text-[#718071]">
              {product.description ||
                "No description added for this product."}
            </p>
          </div>

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Ruler size={18} className="text-[#78977B]" />
                <h3 className="font-semibold text-[#173F2D]">
                  Available Sizes
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <span
                    key={size}
                    className="rounded-lg border border-[#E5E3D5] bg-[#F5F3E8] px-4 py-2 text-sm font-medium text-[#315A40]"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {product.colors?.length > 0 && (
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Palette size={18} className="text-[#78977B]" />
                <h3 className="font-semibold text-[#173F2D]">
                  Available Colors
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <span
                    key={color}
                    className="rounded-lg border border-[#E5E3D5] bg-[#F5F3E8] px-4 py-2 text-sm text-[#315A40]"
                  >
                    {color}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div>
              <h3 className="mb-3 font-semibold text-[#173F2D]">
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

          {/* Product ID */}
          <div className="border-t border-[#E5E3D5] pt-4">
            <p className="break-all text-xs text-[#899087]">
              Product ID: {product._id}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
