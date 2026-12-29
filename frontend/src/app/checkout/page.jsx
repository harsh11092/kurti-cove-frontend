
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import CheckoutGuard from "@/components/auth/CheckoutGuard";
import { createCustomerOrder } from "@/services/orderService";

function CheckoutContent() {
  const router = useRouter();
  const { cartItems, cartTotal, cartCount, clearCart } = useCart();

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [isCartReady, setIsCartReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    setIsCartReady(true);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Place order through cookie-based backend authentication
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!cartItems.length) {
      router.push("/shop");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await createCustomerOrder({
        items: cartItems.map((item) => ({
          productId: item.id || item._id || item.product?._id,
          quantity: item.quantity,
          size: item.size || "",
        })),

        shippingAddress: {
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },

        phone: form.phone,

        paymentMethod:
          paymentMethod === "cod" ? "COD" : "ONLINE",
      });

      if (!response?.success || !response?.order) {
        throw new Error(
          response?.message || "Unable to place your order."
        );
      }

      // Save confirmed backend order for Order Success page
      const savedOrder = {
        id:
          response.order.orderNumber ||
          response.order._id,

        orderNumber: response.order.orderNumber,

        customer: {
          ...form,
        },

        items: response.order.items,

        total: response.order.totalAmount,

        paymentMethod: response.order.paymentMethod,

        date:
          response.order.createdAt ||
          new Date().toISOString(),
      };

      localStorage.setItem(
        "cloths-last-order",
        JSON.stringify(savedOrder)
      );

      // Clear cart only after successful backend order creation
      clearCart();

      router.push("/order-success");
    } catch (error) {
      console.error("Place order error:", error);

      if (error.status === 401 || error.status === 403) {
        router.push("/account?redirect=/checkout");
        return;
      }

      setErrorMessage(
        error.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Checkout Loading Skeleton
  if (!isCartReady) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] px-5 py-12 md:px-12">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="mb-6 h-4 w-32 rounded bg-[#E9E3DA]" />

          <div className="mb-10">
            <div className="h-10 w-48 rounded bg-[#E9E3DA]" />
            <div className="mt-4 h-4 w-64 rounded bg-[#E9E3DA]" />
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            {/* Form Skeleton */}
            <div className="space-y-8 lg:col-span-2">
              <section className="rounded-xl bg-white p-6 md:p-8">
                <div className="mb-6 h-6 w-56 rounded bg-[#E9E3DA]" />

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="h-12 rounded bg-[#E9E3DA]" />
                  <div className="h-12 rounded bg-[#E9E3DA]" />
                  <div className="h-12 rounded bg-[#E9E3DA] sm:col-span-2" />
                </div>
              </section>

              <section className="rounded-xl bg-white p-6 md:p-8">
                <div className="mb-6 h-6 w-48 rounded bg-[#E9E3DA]" />

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="h-12 rounded bg-[#E9E3DA] sm:col-span-2" />
                  <div className="h-12 rounded bg-[#E9E3DA]" />
                  <div className="h-12 rounded bg-[#E9E3DA]" />
                  <div className="h-12 rounded bg-[#E9E3DA]" />
                </div>
              </section>

              <section className="rounded-xl bg-white p-6 md:p-8">
                <div className="mb-6 h-6 w-44 rounded bg-[#E9E3DA]" />

                <div className="mb-3 h-20 rounded-lg bg-[#E9E3DA]" />
                <div className="h-20 rounded-lg bg-[#E9E3DA]" />
              </section>
            </div>

            {/* Summary Skeleton */}
            <aside className="h-fit rounded-xl bg-white p-6 md:p-8">
              <div className="mb-6 h-6 w-40 rounded bg-[#E9E3DA]" />

              <div className="mb-6 space-y-5">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex justify-between gap-3"
                  >
                    <div className="h-4 w-32 rounded bg-[#E9E3DA]" />
                    <div className="h-4 w-16 rounded bg-[#E9E3DA]" />
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-4">
                <div className="flex justify-between">
                  <div className="h-4 w-16 rounded bg-[#E9E3DA]" />
                  <div className="h-4 w-10 rounded bg-[#E9E3DA]" />
                </div>

                <div className="flex justify-between">
                  <div className="h-4 w-20 rounded bg-[#E9E3DA]" />
                  <div className="h-4 w-12 rounded bg-[#E9E3DA]" />
                </div>

                <div className="flex justify-between border-t pt-4">
                  <div className="h-6 w-16 rounded bg-[#E9E3DA]" />
                  <div className="h-6 w-20 rounded bg-[#E9E3DA]" />
                </div>
              </div>

              <div className="mt-7 h-14 rounded bg-[#E9E3DA]" />
              <div className="mx-auto mt-4 h-3 w-48 rounded bg-[#E9E3DA]" />
            </aside>
          </div>
        </div>
      </main>
    );
  }

  // Empty Cart
  if (!cartItems.length) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-5">
        <h1 className="text-3xl font-bold text-[#1A1716]">
          Your cart is empty
        </h1>

        <p className="mt-3 text-gray-500">
          Add some products before checkout.
        </p>

        <button
          type="button"
          onClick={() => router.push("/shop")}
          className="mt-6 bg-[#1A1716] px-8 py-3 text-white transition hover:bg-[#3A302B]"
        >
          Explore Products
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] px-5 py-12 md:px-12">
      <div className="mx-auto max-w-6xl">
        {/* Back To Cart */}
        <div className="mb-6">
          <Link
            href="/cart"
            className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#746A5E] transition hover:text-[#A88965]"
          >
            <span className="text-lg">←</span>
            Back To Cart
          </Link>
        </div>

        {/* Heading */}
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[3px] text-[#A88965]">
            Almost There
          </p>

          <h1 className="mt-3 text-4xl font-bold text-[#1A1716]">
            Checkout
          </h1>

          <p className="mt-2 text-gray-500">
            Complete your details to place your order.
          </p>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 gap-10 lg:grid-cols-3"
        >
          <div className="space-y-8 lg:col-span-2">
            {/* Contact Information */}
            <section className="rounded-xl bg-white p-6 md:p-8">
              <h2 className="mb-6 text-xl font-bold text-[#1A1716]">
                01. Contact Information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <input
                  required
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  autoComplete="name"
                  className="checkout-input"
                />

                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email Address"
                  autoComplete="email"
                  className="checkout-input"
                />

                <input
                  required
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone Number"
                  autoComplete="tel"
                  pattern="[0-9]{10}"
                  title="Enter a valid 10-digit phone number"
                  className="checkout-input sm:col-span-2"
                />
              </div>
            </section>

            {/* Shipping Address */}
            <section className="rounded-xl bg-white p-6 md:p-8">
              <h2 className="mb-6 text-xl font-bold text-[#1A1716]">
                02. Shipping Address
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <input
                  required
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Full Address"
                  autoComplete="street-address"
                  className="checkout-input sm:col-span-2"
                />

                <input
                  required
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City"
                  autoComplete="address-level2"
                  className="checkout-input"
                />

                <input
                  required
                  type="text"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="State"
                  autoComplete="address-level1"
                  className="checkout-input"
                />

                <input
                  required
                  type="text"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="PIN Code"
                  autoComplete="postal-code"
                  pattern="[0-9]{6}"
                  title="Enter a valid 6-digit PIN code"
                  className="checkout-input"
                />
              </div>
            </section>

            {/* Payment Method */}
            <section className="rounded-xl bg-white p-6 md:p-8">
              <h2 className="mb-6 text-xl font-bold text-[#1A1716]">
                03. Payment Method
              </h2>

              <label className="mb-3 flex cursor-pointer items-center gap-3 rounded-lg border border-[#E9E3DA] p-4 transition hover:border-[#A88965]">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
                  className="accent-[#A88965]"
                />

                <span>
                  <strong className="text-[#1A1716]">
                    Cash on Delivery
                  </strong>

                  <span className="block text-sm text-gray-500">
                    Pay when your order arrives.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#E9E3DA] p-4 transition hover:border-[#A88965]">
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
                  className="accent-[#A88965]"
                />

                <span>
                  <strong className="text-[#1A1716]">
                    Online Payment
                  </strong>

                  <span className="block text-sm text-gray-500">
                    Demo option — payment gateway not connected.
                  </span>
                </span>
              </label>
            </section>
          </div>

          {/* Order Summary */}
          <aside className="h-fit rounded-xl bg-white p-6 md:p-8">
            <h2 className="mb-6 text-xl font-bold text-[#1A1716]">
              Order Summary
            </h2>

            <div className="mb-6 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-3 text-sm"
                >
                  <span className="text-gray-600">
                    {item.name || item.title} × {item.quantity}
                  </span>

                  <span className="whitespace-nowrap font-medium text-[#1A1716]">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-[#E9E3DA] pt-4">
              <div className="flex justify-between text-gray-500">
                <span>Items</span>
                <span>{cartCount}</span>
              </div>

              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>

              <div className="flex justify-between border-t border-[#E9E3DA] pt-4 text-xl font-bold text-[#1A1716]">
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full bg-[#1A1716] py-4 text-sm font-semibold uppercase tracking-[2px] text-white transition hover:bg-[#3A302B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Processing..." : "Place Order"}
            </button>

            <p className="mt-4 text-center text-xs text-gray-400">
              Your order will be securely saved to your account.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <CheckoutGuard>
      <CheckoutContent />
    </CheckoutGuard>
  );
}
