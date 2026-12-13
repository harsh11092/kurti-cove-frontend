"use client";

import { useState } from "react";
import {
  FiChevronDown,
  FiChevronUp,
  FiHeart,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTruck,
} from "react-icons/fi";
import { addCartItem } from "@/lib/cartStore";
import { showToast } from "@/lib/toast";
import WishlistToggle from "@/components/WishlistToggle";

const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

function ProductAccordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border-t border-[#e9e1e2]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left text-[10px] font-semibold uppercase tracking-[0.16em] text-[#43383d] transition-colors hover:text-[#781d4f]"
      >
        {title}
        {open ? <FiChevronUp aria-hidden="true" /> : <FiChevronDown aria-hidden="true" />}
      </button>
      {open && <div className="pb-5 text-sm leading-6 text-[#756a6e]">{children}</div>}
    </section>
  );
}

export default function ProductPurchase({ product }) {
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("");
  const [chartOpen, setChartOpen] = useState(false);
  const availableSizes = product.sizes?.length ? product.sizes : sizes;
  const originalPrice = product.mrp;
  const discount =
    product.discount ??
    (originalPrice
      ? Math.round(((originalPrice - product.price) / originalPrice) * 100)
      : 0);

  const addToCart = () => {
    if (!selectedSize) {
      showToast("warning", "Please select a size before adding this product.");
      return;
    }

    try {
      addCartItem({
        slug: product.slug,
        name: product.name,
        image: product.image,
        price: product.price,
        size: selectedSize,
        quantity,
      });
      showToast(
        "success",
        `${quantity} item${quantity > 1 ? "s" : ""} added to your bag.`
      );
    } catch {
      showToast("error", "Could not add this product to your bag.");
    }
  };

  const checkDelivery = () => {
    if (!/^\d{6}$/.test(pincode)) {
      showToast("error", "Enter a valid 6-digit pincode.");
      return;
    }

    showToast("success", `Delivery is available for ${pincode}.`);
  };

  return (
    <div className="min-w-0">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-serif text-2xl font-medium leading-tight text-[#271d22] md:text-3xl">
          {product.name}
        </h1>
        <WishlistToggle
          productId={product._id ?? product.slug}
          iconSize={18}
          className="shrink-0 rounded-full border border-[#e9e1e2] p-2.5 text-[#781d4f] transition hover:border-[#781d4f] hover:bg-[#f8f2f3]"
        />
      </div>

      <p className="mt-2 break-all text-[10px] uppercase tracking-[0.12em] text-[#a18f96]">
        SKU: {product.sku ?? product.slug.toUpperCase()}
      </p>

      <div className="mt-5 flex flex-wrap items-baseline gap-2">
        {originalPrice > product.price && (
          <span className="text-sm text-[#9a8b91] line-through">
            ₹{originalPrice.toLocaleString("en-IN")}
          </span>
        )}
        <span className="text-2xl font-semibold text-[#271d22]">
          ₹{product.price.toLocaleString("en-IN")}
        </span>
        {discount > 0 && (
          <span className="rounded-full bg-[#f7edf0] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#781d4f]">{discount}% off</span>
        )}
      </div>
      <p className="mt-1 text-xs text-[#8b7c82]">Inclusive of all taxes</p>

      <div className="mt-6 border-t border-[#e9e1e2] pt-6">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#43383d]">
            Select size{selectedSize && <span className="ml-2 text-[#781d4f]">· {selectedSize}</span>}
          </p>
          <button
            type="button"
            onClick={() => setChartOpen(true)}
            className="rounded-full border border-[#d9cbd0] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#781d4f] transition hover:border-[#781d4f] hover:bg-[#781d4f] hover:text-white"
          >
            View Size Chart
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {sizes.map((size) => {
            const available = availableSizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                disabled={!available}
                onClick={() => {
                  setSelectedSize(size);
                }}
                aria-pressed={selectedSize === size}
                className={`flex h-11 w-11 items-center justify-center rounded-full border text-xs transition ${
                  selectedSize === size
                    ? "border-[#781d4f] bg-[#781d4f] text-white shadow-[0_4px_12px_rgba(120,29,79,0.2)]"
                    : "border-[#e1d6da] bg-white text-[#43383d] hover:border-[#781d4f] hover:text-[#781d4f]"
                } disabled:cursor-not-allowed disabled:text-neutral-300 disabled:line-through`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-7 flex items-center gap-4">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#43383d]">Qty</span>
        <div className="flex h-10 items-center overflow-hidden rounded-full border border-[#e4d8dc] bg-white">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="w-10 text-[#756a6e] transition hover:bg-[#f8f2f3] disabled:text-neutral-300"
          >
            <FiMinus className="mx-auto" size={14} />
          </button>
          <span className="flex w-9 items-center justify-center text-xs font-semibold text-[#271d22]">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((value) => value + 1)}
            aria-label="Increase quantity"
            className="w-10 text-[#756a6e] transition hover:bg-[#f8f2f3]"
          >
            <FiPlus className="mx-auto" size={14} />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={addToCart}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#781d4f] py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white shadow-[0_8px_24px_rgba(120,29,79,0.2)] transition hover:bg-[#43142d]"
      >
        <FiShoppingBag size={16} aria-hidden="true" />
        Add to bag
      </button>
      <div className="mt-7">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#43383d]">
          Check delivery
        </p>
        <div className="flex overflow-hidden rounded-full border border-[#e4d8dc] bg-white">
          <input
            value={pincode}
            onChange={(event) => setPincode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="Enter pincode"
            aria-label="Delivery pincode"
            className="min-w-0 flex-1 px-4 py-3 text-sm outline-none placeholder:text-[#b2a5aa]"
          />
          <button
            type="button"
            onClick={checkDelivery}
            className="border-l border-[#e4d8dc] px-5 text-[10px] font-semibold uppercase tracking-wider text-[#781d4f] transition hover:bg-[#f8f2f3]"
          >
            Check
          </button>
        </div>
      </div>

      <ul className="mt-5 space-y-3 border-b border-[#e9e1e2] pb-5 text-xs text-[#756a6e]">
        <li className="flex items-center gap-2"><FiTruck size={15} className="text-[#781d4f]" /> Express shipping available</li>
        <li className="flex items-center gap-2"><FiShoppingBag size={15} className="text-[#781d4f]" /> Cash on delivery available</li>
        <li className="flex items-center gap-2"><FiHeart size={15} className="text-[#781d4f]" /> Easy 7-day returns — convenience fee may apply</li>
      </ul>

      <div>
        <ProductAccordion title="Description" defaultOpen>
          <p>{product.description}</p>
          <h2 className="mt-4 font-semibold text-neutral-900">Product Highlights</h2>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Comfortable design for all-day wear</li>
            <li>Easy to style for everyday and special occasions</li>
            <li>Available in sizes {availableSizes.join(", ")}</li>
          </ul>
        </ProductAccordion>

        <ProductAccordion title="Size & Fit">
          <p>All measurements are approximate. Please use the size chart as a guide.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-neutral-200">
                  <th className="px-3 py-2">Size</th>
                  <th className="px-3 py-2">Chest</th>
                  <th className="px-3 py-2">Waist</th>
                  <th className="px-3 py-2">Length</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((size, index) => (
                  <tr key={size} className="border-b border-neutral-100">
                    <td className="px-3 py-2">{size}</td>
                    <td className="px-3 py-2">{34 + index * 2}&quot;</td>
                    <td className="px-3 py-2">{28 + index * 2}&quot;</td>
                    <td className="px-3 py-2">{44 + index}&quot;</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ProductAccordion>

        <ProductAccordion title="Material & Care">
          <p>Refer to the garment label for fabric composition and care instructions.</p>
        </ProductAccordion>

        <ProductAccordion title="Specifications">
          <dl className="grid grid-cols-2 gap-y-2">
            <dt>Category</dt>
            <dd>{product.category.replaceAll("-", " ")}</dd>
            <dt>Available sizes</dt>
            <dd>{availableSizes.join(", ")}</dd>
            <dt>SKU</dt>
            <dd>{product.sku ?? product.slug.toUpperCase()}</dd>
          </dl>
        </ProductAccordion>
      </div>

      {chartOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setChartOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-chart-title"
            className="w-full max-w-lg bg-white p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="size-chart-title" className="text-sm font-semibold uppercase tracking-widest">
                Size Chart
              </h2>
              <button
                type="button"
                onClick={() => setChartOpen(false)}
                aria-label="Close size chart"
                className="px-2 py-1 text-xl"
              >
                ×
              </button>
            </div>
            <p className="mt-2 text-xs text-neutral-500">Approximate measurements in inches.</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-y border-neutral-200">
                    <th className="px-3 py-3">Size</th>
                    <th className="px-3 py-3">Chest</th>
                    <th className="px-3 py-3">Waist</th>
                    <th className="px-3 py-3">Length</th>
                  </tr>
                </thead>
                <tbody>
                  {sizes.map((size, index) => (
                    <tr key={size} className="border-b border-neutral-100">
                      <td className="px-3 py-3">{size}</td>
                      <td className="px-3 py-3">{34 + index * 2}&quot;</td>
                      <td className="px-3 py-3">{28 + index * 2}&quot;</td>
                      <td className="px-3 py-3">{44 + index}&quot;</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
