
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  ArrowLeft,
  ArrowUpRight,
  ShoppingBag,
  LoaderCircle,
  AlertCircle,
  CalendarDays,
  MapPin,
  CreditCard,
  RefreshCw,
} from "lucide-react";

import { getCustomerOrders } from "@/services/orderService";

const formatPrice = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  processing: "bg-indigo-50 text-indigo-700 border-indigo-200",
  shipped: "bg-purple-50 text-purple-700 border-purple-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

const paymentStyles = {
  pending: "text-amber-700",
  paid: "text-green-700",
  failed: "text-red-700",
  refunded: "text-purple-700",
};

export default function CustomerOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getCustomerOrders();

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to fetch your orders."
        );
      }

      setOrders(
        Array.isArray(response.orders) ? response.orders : []
      );
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        router.replace(
          "/account?redirect=/account/dashboard/orders"
        );
        return;
      }

      setError(
        err.message || "Unable to load your orders. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="mx-auto w-full max-w-6xl">
      {/* Page Header */}
      <div className="mb-8">
        <Link
          href="/account/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#8B735B] transition hover:text-[#1A1716]"
        >
          <ArrowLeft size={15} />
          Back to Dashboard
        </Link>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs uppercase tracking-[3px] text-[#A88658]">
              Your Purchases
            </p>

            <h1 className="mt-3 font-serif text-3xl text-[#1A1716] md:text-4xl">
              My Orders
            </h1>

            <p className="mt-3 text-sm text-[#746A5E]">
              View your purchases and keep track of your orders.
            </p>
          </div>

          {!isLoading && !error && (
            <div className="border border-[#E5DCCF] bg-white px-5 py-3">
              <p className="text-xs text-[#A69A8B]">
                Total Orders
              </p>

              <p className="mt-1 font-serif text-2xl text-[#1A1716]">
                {orders.length}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-[300px] flex-col items-center justify-center border border-[#E5DCCF] bg-white">
          <LoaderCircle
            size={36}
            className="animate-spin text-[#A88658]"
          />

          <p className="mt-4 text-sm text-[#746A5E]">
            Loading your orders...
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="border border-[#E5DCCF] bg-white px-6 py-16 text-center">
          <AlertCircle
            size={38}
            className="mx-auto text-[#A88658]"
          />

          <h2 className="mt-5 font-serif text-2xl text-[#1A1716]">
            Unable to load orders
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm text-[#746A5E]">
            {error}
          </p>

          <button
            onClick={fetchOrders}
            className="mt-7 inline-flex items-center gap-2 bg-[#1A1716] px-7 py-3 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#8B735B]"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      )}

      {/* Empty Orders */}
      {!isLoading && !error && orders.length === 0 && (
        <div className="border border-[#E5DCCF] bg-white px-5 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center bg-[#F5EFE6] text-[#A88658]">
            <ShoppingBag size={30} strokeWidth={1.4} />
          </div>

          <h2 className="mt-6 font-serif text-2xl text-[#1A1716]">
            No orders yet
          </h2>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#746A5E]">
            You haven't placed any orders yet. Explore our collection
            and find something you love.
          </p>

          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 bg-[#1A1716] px-8 py-4 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#8B735B]"
          >
            Explore Collection
            <ArrowUpRight size={16} />
          </Link>
        </div>
      )}

      {/* Orders List */}
      {!isLoading && !error && orders.length > 0 && (
        <div className="space-y-6">
          {orders.map((order) => {
            const orderStatus = String(
              order.orderStatus || "pending"
            ).toLowerCase();

            const paymentStatus = String(
              order.paymentStatus || "pending"
            ).toLowerCase();

            return (
              <article
                key={order._id}
                className="overflow-hidden border border-[#E5DCCF] bg-white"
              >
                {/* Order Header */}
                <div className="flex flex-col justify-between gap-5 border-b border-[#E5DCCF] bg-[#FCFAF7] p-5 sm:flex-row sm:items-center md:px-7">
                  <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[1.5px] text-[#A69A8B]">
                        Order Number
                      </p>

                      <p className="mt-2 break-all text-sm font-semibold text-[#1A1716]">
                        {order.orderNumber}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[1.5px] text-[#A69A8B]">
                        Order Date
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-sm text-[#746A5E]">
                        <CalendarDays size={15} />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[1.5px] text-[#A69A8B]">
                        Total Amount
                      </p>

                      <p className="mt-2 font-semibold text-[#1A1716]">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${
                        statusStyles[orderStatus] ||
                        "border-gray-200 bg-gray-50 text-gray-600"
                      }`}
                    >
                      {orderStatus}
                    </span>
                  </div>
                </div>

                {/* Order Products */}
                <div className="space-y-5 p-5 md:p-7">
                  {order.items?.map((item, index) => (
                    <div
                      key={`${order._id}-${index}`}
                      className="flex gap-4"
                    >
                      <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#F5F0E9] sm:h-28 sm:w-24">
                        <img
                          src={
                            item.image || "/placeholder.png"
                          }
                          alt={item.name || "Product"}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <h3 className="line-clamp-2 text-sm font-medium text-[#1A1716] sm:text-base">
                          {item.name}
                        </h3>

                        {item.size && (
                          <p className="mt-2 text-xs text-[#746A5E]">
                            Size: {item.size}
                          </p>
                        )}

                        <p className="mt-1 text-xs text-[#746A5E]">
                          Quantity: {item.quantity}
                        </p>

                        <p className="mt-2 text-sm font-semibold text-[#8B735B]">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Footer */}
                <div className="grid gap-4 border-t border-[#E5DCCF] bg-[#FCFAF7] p-5 sm:grid-cols-2 md:px-7">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-[#746A5E]">
                      <CreditCard size={15} />

                      <span>
                        Payment: {order.paymentMethod || "COD"}
                      </span>
                    </div>

                    <p className="text-xs text-[#746A5E]">
                      Payment Status:{" "}
                      <span
                        className={`font-semibold ${
                          paymentStyles[paymentStatus] ||
                          "text-[#746A5E]"
                        }`}
                      >
                        {paymentStatus}
                      </span>
                    </p>

                    {order.shippingAddress && (
                      <div className="flex items-start gap-2 text-xs text-[#746A5E]">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0"
                        />

                        <span>
                          {order.shippingAddress.address},{" "}
                          {order.shippingAddress.city},{" "}
                          {order.shippingAddress.state} -{" "}
                          {order.shippingAddress.pincode}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-center gap-2 sm:items-end">
                    {order.trackingNumber && (
                      <p className="text-xs text-[#746A5E]">
                        Tracking:{" "}
                        <span className="font-semibold text-[#1A1716]">
                          {order.trackingNumber}
                        </span>
                      </p>
                    )}

                    {order.courierName && (
                      <p className="text-xs text-[#746A5E]">
                        Courier: {order.courierName}
                      </p>
                    )}

                    <p className="text-xs text-[#746A5E]">
                      {order.items?.length || 0} product(s)
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
