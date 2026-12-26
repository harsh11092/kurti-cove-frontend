
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import CartAnimationStage from "@/components/cart/CartAnimationStage";
import ImageSkeleton from "@/components/ui/ImageSkeleton";

export default function CartPage() {
  const router = useRouter();

  const {
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
    addToCart,
  } = useCart();

  const [removedProduct, setRemovedProduct] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [isCartReady, setIsCartReady] = useState(false);

  useEffect(() => {
    setIsCartReady(true);
  }, []);

  const handleRemove = (item) => {
    setRemovedProduct(item);
    removeFromCart(item.id);
    setShowAnimation(true);
  };

  const handleUndoRemove = () => {
    if (!removedProduct) return;

    // Restore the original quantity
    for (let i = 0; i < removedProduct.quantity; i++) {
      addToCart({
        ...removedProduct,
        quantity: undefined,
      });
    }

    setShowAnimation(false);
    setRemovedProduct(null);
  };

  const handleCloseAnimation = () => {
    setShowAnimation(false);
    setRemovedProduct(null);
  };

  const handleCheckout = () => {
    if (!cartItems.length) return;
    router.push("/checkout");
  };

  const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;

  return (
    <>
      <main className="min-h-screen bg-[#FAF7F2] px-4 py-12 md:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          {/* Continue Shopping - Top Navigation */}
          <div className="mb-8">
            <button
              type="button"
              onClick={() => router.push("/shop")}
              className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[2px] text-[#746A5E] transition hover:text-[#A88965]"
            >
              <span className="text-lg">←</span>
              Continue Shopping
            </button>
          </div>

          {/* Heading */}
          <div className="mb-12 text-center">
            <p className="text-xs uppercase tracking-[4px] text-[#746A5E]">
              CLOTHS COLLECTION
            </p>

            <h1 className="mt-4 font-serif text-4xl text-[#1A1716] md:text-6xl">
              Your Shopping Bag
            </h1>

            <p className="mt-4 text-sm text-[#746A5E]">
              {isCartReady
                ? `${cartCount} ${cartCount === 1 ? "item" : "items"} in your bag`
                : "Loading your bag..."}
            </p>
          </div>

          {/* Cart Loading Skeleton */}
          {!isCartReady ? (
            <div className="grid animate-pulse gap-12 lg:grid-cols-[1fr_380px]">

              {/* Product Skeletons */}
              <div>
                <div className="hidden grid-cols-[2fr_1fr_1fr_1fr] border-b border-[#DED6CD] pb-4 md:grid">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-3 w-16 rounded bg-[#E9E3DA]"
                    />
                  ))}
                </div>

                <div className="divide-y divide-[#DED6CD]">
                  {Array.from({ length: 2 }).map((_, index) => (
                    <div
                      key={index}
                      className="grid gap-5 py-7 md:grid-cols-[2fr_1fr_1fr_1fr] md:items-center"
                    >
                      <div className="flex gap-5">
                        <ImageSkeleton className="h-32 w-24 shrink-0" />

                        <div className="flex flex-1 flex-col justify-center gap-4">
                          <div className="h-5 w-3/4 rounded bg-[#E9E3DA]" />
                          <div className="h-3 w-1/3 rounded bg-[#E9E3DA]" />
                          <div className="h-3 w-16 rounded bg-[#E9E3DA]" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:block">
                        <div className="h-4 w-16 rounded bg-[#E9E3DA]" />
                      </div>

                      <div className="flex items-center justify-between md:block">
                        <div className="h-10 w-28 rounded bg-[#E9E3DA]" />
                      </div>

                      <div className="flex items-center justify-between md:justify-end">
                        <div className="h-4 w-16 rounded bg-[#E9E3DA]" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 h-4 w-36 rounded bg-[#E9E3DA]" />
              </div>

              {/* Order Summary Skeleton */}
              <aside className="h-fit border border-[#DED6CD] bg-[#F4EFE8] p-6 md:p-8">
                <div className="h-7 w-40 rounded bg-[#E9E3DA]" />

                <div className="mt-8 space-y-6">
                  <div className="flex justify-between">
                    <div className="h-4 w-28 rounded bg-[#E9E3DA]" />
                    <div className="h-4 w-16 rounded bg-[#E9E3DA]" />
                  </div>

                  <div className="flex justify-between">
                    <div className="h-4 w-20 rounded bg-[#E9E3DA]" />
                    <div className="h-4 w-12 rounded bg-[#E9E3DA]" />
                  </div>

                  <div className="h-px bg-[#DED6CD]" />

                  <div className="flex justify-between">
                    <div className="h-5 w-16 rounded bg-[#E9E3DA]" />
                    <div className="h-5 w-20 rounded bg-[#E9E3DA]" />
                  </div>
                </div>

                <div className="mt-8 h-14 w-full rounded bg-[#E9E3DA]" />

                <div className="mx-auto mt-5 h-3 w-48 rounded bg-[#E9E3DA]" />
              </aside>
            </div>
          ) : cartItems.length === 0 ? (

            /* Empty Cart */
            <div className="mx-auto max-w-xl py-20 text-center">
              <div className="mb-6 text-6xl">🛍️</div>

              <h2 className="font-serif text-3xl text-[#1A1716]">
                Your bag is empty
              </h2>

              <p className="mt-4 text-sm text-[#746A5E]">
                Discover something beautiful and make it yours.
              </p>

              <button
                onClick={() => router.push("/shop")}
                className="mt-8 bg-[#1A1716] px-10 py-4 text-xs uppercase tracking-[3px] text-white transition hover:bg-[#746A5E]"
              >
                Explore Collection
              </button>
            </div>

          ) : (
            <div className="grid gap-12 lg:grid-cols-[1fr_380px]">

              {/* Cart Products */}
              <div>
                <div className="hidden grid-cols-[2fr_1fr_1fr_1fr] border-b border-[#DED6CD] pb-4 text-xs uppercase tracking-[2px] text-[#746A5E] md:grid">
                  <span>Product</span>
                  <span>Price</span>
                  <span>Quantity</span>
                  <span className="text-right">Total</span>
                </div>

                <div className="divide-y divide-[#DED6CD]">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="grid gap-5 py-7 md:grid-cols-[2fr_1fr_1fr_1fr] md:items-center"
                    >

                      {/* Product */}
                      <div className="flex gap-5">
                        <div className="h-32 w-24 shrink-0 overflow-hidden bg-[#E9E3DA]">
                          <img
                            src={item.image || item.thumbnail}
                            alt={item.name || item.title}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="flex flex-col justify-center">
                          <h3 className="font-serif text-lg text-[#1A1716]">
                            {item.name || item.title}
                          </h3>

                          <p className="mt-2 text-xs uppercase tracking-widest text-[#746A5E]">
                            Size: {item.size || "M"}
                          </p>

                          <button
                            onClick={() => handleRemove(item)}
                            className="mt-4 w-fit text-xs uppercase tracking-widest text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="flex items-center justify-between md:block">
                        <span className="text-xs text-[#746A5E] md:hidden">
                          Price
                        </span>

                        <span className="text-sm text-[#1A1716]">
                          {formatPrice(item.price)}
                        </span>
                      </div>

                      {/* Quantity */}
                      <div className="flex items-center justify-between md:block">
                        <span className="text-xs text-[#746A5E] md:hidden">
                          Quantity
                        </span>

                        <div className="flex w-fit items-center border border-[#D8D0C7]">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                            className="px-3 py-2 text-[#1A1716] disabled:opacity-30"
                          >
                            −
                          </button>

                          <span className="min-w-8 text-center text-sm">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="px-3 py-2 text-[#1A1716]"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Total */}
                      <div className="flex items-center justify-between md:justify-end">
                        <span className="text-xs text-[#746A5E] md:hidden">
                          Total
                        </span>

                        <span className="text-sm font-medium text-[#1A1716]">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <aside className="h-fit border border-[#DED6CD] bg-[#F4EFE8] p-6 md:p-8">
                <h2 className="font-serif text-2xl text-[#1A1716]">
                  Order Summary
                </h2>

                <div className="mt-8 space-y-5">
                  <div className="flex justify-between text-sm text-[#746A5E]">
                    <span>Subtotal ({cartCount} items)</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>

                  <div className="flex justify-between text-sm text-[#746A5E]">
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>

                  <div className="h-px bg-[#DED6CD]" />

                  <div className="flex justify-between text-base font-medium text-[#1A1716]">
                    <span>Total</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={handleCheckout}
                  disabled={cartItems.length === 0}
                  className="mt-8 w-full bg-[#1A1716] px-6 py-5 text-xs uppercase tracking-[3px] text-white transition hover:bg-[#746A5E] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Proceed to Checkout
                </button>

                <p className="mt-5 text-center text-xs leading-6 text-[#746A5E]">
                  Secure Shopping · Premium Quality · Easy Returns
                </p>
              </aside>
            </div>
          )}
        </div>
      </main>

      {/* Remove Animation - Unchanged */}
      {showAnimation && removedProduct && (
        <CartAnimationStage
          mode="remove"
          product={{
            id: removedProduct.id,
            name: removedProduct.name || removedProduct.title,
            price: removedProduct.price,
            image: removedProduct.image || removedProduct.thumbnail,
            size: removedProduct.size || "M",
            quantity: removedProduct.quantity,
            particleColors: ["#221C19", "#C8A97E", "#E8DDD5"],
          }}
          speed={animationSpeed}
          onSpeedChange={setAnimationSpeed}
          onClose={handleCloseAnimation}
          onViewBag={handleCloseAnimation}
          onUndoRemove={handleUndoRemove}
        />
      )}
    </>
  );
}
