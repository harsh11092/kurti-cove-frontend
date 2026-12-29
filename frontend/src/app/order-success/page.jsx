
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

export default function OrderSuccessPage() {
  const router = useRouter();
  const { clearCart } = useCart();

  const [order, setOrder] = useState(null);
  const [isOrderReady, setIsOrderReady] = useState(false);

  useEffect(() => {
    try {
      const savedOrder = localStorage.getItem("cloths-last-order");

      if (savedOrder) {
        setOrder(JSON.parse(savedOrder));
      }
    } catch (error) {
      console.error("Order loading error:", error);
    } finally {
      setIsOrderReady(true);
    }
  }, []);

  const handleContinueShopping = () => {
    // Cart is already cleared after successful order placement
    clearCart();

    localStorage.removeItem("cloths-last-order");

    router.push("/shop");
  };

  // Order Loading Skeleton
  if (!isOrderReady) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] px-5 py-16">
        <div className="mx-auto max-w-2xl animate-pulse rounded-2xl bg-white p-7 text-center shadow-sm md:p-12">

          {/* Success Icon Skeleton */}
          <div className="mx-auto h-20 w-20 rounded-full bg-[#E9E3DA]" />

          {/* Heading Skeleton */}
          <div className="mx-auto mt-8 h-4 w-24 rounded bg-[#E9E3DA]" />

          <div className="mx-auto mt-4 h-9 w-64 max-w-full rounded bg-[#E9E3DA]" />

          <div className="mx-auto mt-4 h-4 w-full max-w-md rounded bg-[#E9E3DA]" />
          <div className="mx-auto mt-2 h-4 w-3/4 rounded bg-[#E9E3DA]" />

          {/* Order Details Skeleton */}
          <div className="mt-8 space-y-5 rounded-xl bg-[#FAF7F2] p-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex justify-between gap-4">
                <div className="h-4 w-24 rounded bg-[#E9E3DA]" />
                <div className="h-4 w-32 rounded bg-[#E9E3DA]" />
              </div>
            ))}
          </div>

          {/* Delivery Address Skeleton */}
          <div className="mt-8 text-left">
            <div className="mb-5 h-6 w-40 rounded bg-[#E9E3DA]" />

            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-4 w-3/4 rounded bg-[#E9E3DA]"
                />
              ))}
            </div>
          </div>

          {/* Button Skeleton */}
          <div className="mt-10 border-t pt-6">
            <div className="mx-auto h-4 w-full rounded bg-[#E9E3DA]" />
            <div className="mt-6 h-14 w-full rounded-lg bg-[#E9E3DA]" />
          </div>

        </div>
      </main>
    );
  }

  // No Order Found
  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF7F2]">
        <div className="px-5 text-center">
          <h1 className="text-2xl font-bold">
            No order found
          </h1>

          <button
            type="button"
            onClick={() => router.push("/shop")}
            className="mt-5 rounded-lg bg-[#1A1716] px-7 py-3 text-white"
          >
            Continue Shopping
          </button>
        </div>
      </main>
    );
  }

  const isCOD =
    String(order.paymentMethod).toUpperCase() === "COD";

  const orderTotal = Number(order.total || 0);

  return (
    <main className="min-h-screen bg-[#FAF7F2] px-5 py-16">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-7 text-center shadow-sm md:p-12">

        {/* Success Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
          ✓
        </div>

        <p className="mt-8 text-sm tracking-[0.3em] text-gray-400">
          CLOTHS
        </p>

        <h1 className="mt-3 text-3xl font-bold md:text-4xl">
          Order Confirmed!
        </h1>

        <p className="mt-3 text-gray-500">
          Thank you for shopping with us. Your order has been placed successfully.
        </p>

        {/* Order Details */}
        <div className="mt-8 space-y-3 rounded-xl bg-[#FAF7F2] p-5 text-left">

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Order ID</span>
            <strong className="break-all text-right">
              {order.orderNumber || order.id}
            </strong>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Total Amount</span>
            <strong>${orderTotal.toFixed(2)}</strong>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Payment</span>

            <strong className="text-right">
              {isCOD
                ? "Cash on Delivery"
                : "Online Payment (Demo)"}
            </strong>
          </div>

          {order.date && (
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Order Date</span>

              <strong className="text-right">
                {new Date(order.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </strong>
            </div>
          )}
        </div>

        {/* Delivery Address */}
        <div className="mt-8 text-left">
          <h2 className="mb-3 text-lg font-bold">
            Delivery Address
          </h2>

          <p className="leading-7 text-gray-500">
            {order.customer?.name}
            <br />
            {order.customer?.address}
            <br />
            {order.customer?.city}, {order.customer?.state}
            <br />
            PIN: {order.customer?.pincode}
            <br />
            Phone: {order.customer?.phone}
          </p>
        </div>

        {/* Continue Shopping */}
        <div className="mt-8 border-t pt-6">
          <p className="text-sm text-gray-400">
            A confirmation email is not sent yet. Email notifications will be
            added separately.
          </p>

          <button
            type="button"
            onClick={handleContinueShopping}
            className="mt-6 w-full rounded-lg bg-[#1A1716] py-4 font-semibold text-white transition hover:bg-[#3A302B]"
          >
            Continue Shopping
          </button>
        </div>

      </div>
    </main>
  );
};