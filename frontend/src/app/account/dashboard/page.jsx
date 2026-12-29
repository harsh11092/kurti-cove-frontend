
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  Package,
  Heart,
  MapPin,
  UserRound,
  ShieldCheck,
  ShoppingBag,
  ArrowUpRight,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
  Clock3,
  Truck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LockKeyhole,
  RefreshCw,
  Trash2,
  Eye,
  EyeOff,
  Save,
  Camera,
  ArrowLeft,
} from "lucide-react";

import { useWishlist } from "@/context/WishlistContext";
import { getCustomerOrders } from "@/services/orderService";

import {
  getCustomerProfile,
  updateCustomerProfile,
  changeCustomerPassword,
  uploadCustomerProfileImage,
} from "@/services/authService";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getOrderStatus = (status) => {
  const normalized = String(status || "pending").toLowerCase();

  const statusMap = {
    pending: {
      label: "Pending",
      icon: Clock3,
      className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    confirmed: {
      label: "Confirmed",
      icon: CheckCircle2,
      className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    processing: {
      label: "Processing",
      icon: RefreshCw,
      className: "bg-violet-50 text-violet-700 border-violet-200",
    },
    shipped: {
      label: "Shipped",
      icon: Truck,
      className: "bg-indigo-50 text-indigo-700 border-indigo-200",
    },
    delivered: {
      label: "Delivered",
      icon: CheckCircle2,
      className: "bg-green-50 text-green-700 border-green-200",
    },
    cancelled: {
      label: "Cancelled",
      icon: XCircle,
      className: "bg-red-50 text-red-700 border-red-200",
    },
  };

  return (
    statusMap[normalized] || {
      label: normalized,
      icon: AlertCircle,
      className: "bg-gray-50 text-gray-700 border-gray-200",
    }
  );
};

const getProductId = (product) =>
  product?.id ??
  product?._id ??
  product?.productId ??
  product?.product?._id ??
  product?.product?.id;

const getProductName = (product) =>
  product?.name ||
  product?.title ||
  product?.productName ||
  product?.product?.name ||
  product?.product?.title ||
  "Product";

const getProductImage = (product) =>
  product?.image ||
  product?.thumbnail ||
  product?.images?.[0] ||
  product?.product?.image ||
  product?.product?.thumbnail ||
  product?.product?.images?.[0] ||
  "/placeholder.png";

const inputClass =
  "w-full rounded-xl border border-[#E5DCCF] bg-white px-4 py-3 text-sm text-[#342B25] outline-none transition placeholder:text-[#B4A99F] focus:border-[#A66A45] focus:ring-2 focus:ring-[#A66A45]/10";

function PageHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-8">
      <p className="text-xs font-semibold uppercase tracking-[3px] text-[#A88658]">
        {eyebrow}
      </p>

      <h1 className="mt-3 font-serif text-3xl text-[#1A1716] sm:text-4xl">
        {title}
      </h1>

      {description && (
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#746A5E]">
          {description}
        </p>
      )}
    </div>
  );
}

function SectionHeading({
  title,
  description,
  href,
  linkText = "View all",
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold text-[#29231F] sm:text-xl">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-[#8A8179]">
            {description}
          </p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#A66A45] transition hover:text-[#75472E]"
        >
          {linkText}
          <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F1E9] text-[#A66A45]">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-[#968B81]">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-[#342B25]">
          {value || "Not added yet"}
        </p>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, description, href }) {
  const content = (
    <div className="h-full rounded-2xl border border-[#EDE5DC] bg-white p-4 transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F1E9] text-[#A66A45]">
          <Icon size={21} />
        </div>

        {href && (
          <ArrowUpRight size={17} className="text-[#A66A45]" />
        )}
      </div>

      <p className="mt-4 text-2xl font-semibold text-[#29231F]">
        {value}
      </p>

      <p className="mt-1 text-sm font-semibold text-[#51463E]">
        {label}
      </p>

      <p className="mt-1 text-xs text-[#968B81]">
        {description}
      </p>
    </div>
  );

  return href ? (
    <Link href={href} className="block h-full">
      {content}
    </Link>
  ) : (
    content
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  href,
  buttonText,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E5D9CC] bg-[#FFFCF8] px-5 py-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F1E9] text-[#A66A45]">
        <Icon size={25} />
      </div>

      <h3 className="mt-4 text-base font-semibold text-[#342B25]">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-[#8A8179]">
        {description}
      </p>

      {href && (
        <Link
          href={href}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#A66A45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#875437]"
        >
          {buttonText}
          <ArrowUpRight size={16} />
        </Link>
      )}
    </div>
  );
}

function FormMessage({ message, type = "success" }) {
  if (!message) return null;

  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm ${
        type === "error"
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-green-200 bg-green-50 text-green-700"
      }`}
    >
      {message}
    </div>
  );
}

// --------------------------------------------------
// OVERVIEW SECTION
// --------------------------------------------------

function OverviewSection({
  customer,
  orders,
  ordersLoading,
  ordersError,
  wishlistItems,
}) {
  const customerName = customer?.name || "Customer";
  const firstName = customerName.trim().split(" ")[0];

  const totalOrders = orders.length;

  const deliveredOrders = orders.filter(
    (order) =>
      String(order?.orderStatus || "").toLowerCase() === "delivered"
  ).length;

  const pendingOrders = orders.filter((order) =>
    ["pending", "confirmed", "processing", "shipped"].includes(
      String(order?.orderStatus || "").toLowerCase()
    )
  ).length;

  const address = [
    customer?.address,
    customer?.city,
    customer?.state,
    customer?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const recentOrders = orders.slice(0, 3);
  const recentWishlist = wishlistItems.slice(0, 4);

  const quickLinks = [
    {
      title: "My Orders",
      description: "Track and manage your orders",
      icon: Package,
      href: "/account/dashboard/orders",
    },
    {
      title: "My Wishlist",
      description: "Your saved favourite products",
      icon: Heart,
      href: "/account/dashboard?section=wishlist",
    },
    {
      title: "My Profile",
      description: "Manage your personal information",
      icon: UserRound,
      href: "/account/dashboard?section=profile",
    },
    {
      title: "My Addresses",
      description: "Manage your delivery address",
      icon: MapPin,
      href: "/account/dashboard?section=addresses",
    },
    {
      title: "Change Password",
      description: "Keep your account secure",
      icon: LockKeyhole,
      href: "/account/dashboard?section=password",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7 sm:space-y-9">
      <section className="relative overflow-hidden rounded-3xl bg-[#342B25] px-5 py-7 text-white sm:px-8 sm:py-9 lg:px-10">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-32 h-48 w-48 rounded-full border-[25px] border-white/5" />

        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B89E]">
              CLOTHS · MY ACCOUNT
            </p>

            <h1 className="mt-3 text-2xl font-semibold sm:text-3xl lg:text-4xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
              Manage your account, track your orders, explore your wishlist
              and keep your personal information up to date.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-[#D7AE8E] px-5 py-3 text-sm font-semibold text-[#342B25] transition hover:bg-white"
          >
            <ShoppingBag size={17} />
            Continue Shopping
          </Link>
        </div>
      </section>

      <section>
        <SectionHeading
          title="Your Account Overview"
          description="A quick look at your CLOTHS account activity."
        />

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            icon={Package}
            label="Total Orders"
            value={ordersLoading ? "..." : totalOrders}
            description="All your placed orders"
            href="/account/dashboard/orders"
          />

          <StatCard
            icon={Truck}
            label="Active Orders"
            value={ordersLoading ? "..." : pendingOrders}
            description="Orders being processed"
            href="/account/dashboard/orders"
          />

          <StatCard
            icon={CheckCircle2}
            label="Delivered"
            value={ordersLoading ? "..." : deliveredOrders}
            description="Successfully delivered"
            href="/account/dashboard/orders"
          />

          <StatCard
            icon={Heart}
            label="Wishlist Items"
            value={wishlistItems.length}
            description="Products saved for later"
            href="/account/dashboard?section=wishlist"
          />
        </div>
      </section>

      <section>
        <SectionHeading
          title="Personal Information"
          description="Your account details and saved delivery information."
          href="/account/dashboard?section=profile"
          linkText="Edit profile"
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-[#EDE5DC] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#F0EAE3] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[#F8F1E9] text-[#A66A45]">
                  {customer?.profileImage ? (
                    <img
                      src={customer.profileImage}
                      alt={customerName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserRound size={23} />
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-[#342B25]">
                    {customerName}
                  </h3>
                  <p className="text-xs text-[#968B81]">
                    CLOTHS Customer
                  </p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
                <ShieldCheck size={14} />
                {customer?.emailVerified ? "Verified" : "Unverified"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 pt-5 sm:grid-cols-2">
              <InfoItem icon={Mail} label="Email Address" value={customer?.email} />
              <InfoItem icon={Phone} label="Phone Number" value={customer?.phone} />
              <InfoItem icon={UserRound} label="Full Name" value={customer?.name} />
              <InfoItem icon={CalendarDays} label="Member Since" value={formatDate(customer?.createdAt)} />
            </div>

            <Link
              href="/account/dashboard?section=profile"
              className="mt-6 flex items-center justify-between border-t border-[#F0EAE3] pt-4 text-sm font-semibold text-[#A66A45] hover:text-[#75472E]"
            >
              Manage Personal Information
              <ChevronRight size={18} />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#EDE5DC] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#F0EAE3] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F1E9] text-[#A66A45]">
                  <MapPin size={21} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#342B25]">Default Address</h3>
                  <p className="mt-1 text-xs text-[#968B81]">
                    Your saved delivery address
                  </p>
                </div>
              </div>

              <Link
                href="/account/dashboard?section=addresses"
                className="text-sm font-semibold text-[#A66A45] hover:text-[#75472E]"
              >
                Edit
              </Link>
            </div>

            {address ? (
              <div className="pt-5">
                <div className="flex items-start gap-3">
                  <MapPin size={19} className="mt-1 shrink-0 text-[#A66A45]" />
                  <div>
                    <p className="font-semibold text-[#342B25]">
                      {customer?.name || "Delivery Address"}
                    </p>

                    <p className="mt-2 text-sm leading-7 text-[#766B62]">
                      {address}
                    </p>

                    {customer?.phone && (
                      <p className="mt-3 text-sm text-[#766B62]">
                        Phone: {customer.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-7 text-center">
                <MapPin size={27} className="mx-auto text-[#B69B83]" />
                <p className="mt-3 text-sm font-semibold text-[#342B25]">
                  No address saved yet
                </p>
                <p className="mt-1 text-xs text-[#968B81]">
                  Add your address for a smoother checkout.
                </p>
                <Link
                  href="/account/dashboard?section=addresses"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#A66A45] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#875437]"
                >
                  Add Address
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            )}

            {address && (
              <Link
                href="/account/dashboard?section=addresses"
                className="mt-6 flex items-center justify-between border-t border-[#F0EAE3] pt-4 text-sm font-semibold text-[#A66A45] hover:text-[#75472E]"
              >
                Manage Addresses
                <ChevronRight size={18} />
              </Link>
            )}
          </div>
        </div>
      </section>

      <section>
        <SectionHeading
          title="Recent Orders"
          description="Keep track of your latest purchases."
          href="/account/dashboard/orders"
        />

        <div className="overflow-hidden rounded-2xl border border-[#EDE5DC] bg-white">
          {ordersLoading ? (
            <div className="space-y-4 p-5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-[#F5F1EC]"
                />
              ))}
            </div>
          ) : ordersError ? (
            <div className="p-6 text-center">
              <AlertCircle size={25} className="mx-auto text-amber-600" />
              <p className="mt-3 text-sm text-[#766B62]">{ordersError}</p>
            </div>
          ) : recentOrders.length > 0 ? (
            <div className="divide-y divide-[#F0EAE3]">
              {recentOrders.map((order) => {
                const status = getOrderStatus(order?.orderStatus);
                const StatusIcon = status.icon;

                return (
                  <div
                    key={order._id || order.orderNumber}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="min-w-0">
                      <p className="break-all text-sm font-semibold text-[#342B25]">
                        Order #{order?.orderNumber || order?._id}
                      </p>

                      <p className="mt-1 text-xs text-[#968B81]">
                        {formatDate(order?.createdAt)} · {order?.items?.length || 0} items
                      </p>

                      <p className="mt-2 text-sm font-semibold text-[#51463E]">
                        {formatPrice(order?.totalAmount)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${status.className}`}>
                        <StatusIcon size={14} />
                        {status.label}
                      </span>

                      <Link
                        href="/account/dashboard/orders"
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#A66A45]"
                      >
                        View <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-5">
              <EmptyState
                icon={ShoppingBag}
                title="No orders yet"
                description="Your recent purchases will appear here."
                href="/shop"
                buttonText="Start Shopping"
              />
            </div>
          )}
        </div>
      </section>

      <section>
        <SectionHeading
          title="My Wishlist"
          description="Your favourite products, saved in one place."
          href="/account/dashboard?section=wishlist"
        />

        {recentWishlist.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {recentWishlist.map((product, index) => {
              const productId = getProductId(product);
              const productName = getProductName(product);

              return (
                <Link
                  key={productId ?? index}
                  href={productId ? `/products/${productId}` : "/account/dashboard?section=wishlist"}
                  className="group overflow-hidden rounded-2xl border border-[#EDE5DC] bg-white transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F3EE]">
                    <img
                      src={getProductImage(product)}
                      alt={productName}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#A66A45] shadow-sm">
                      <Heart size={16} fill="currentColor" />
                    </div>
                  </div>

                  <div className="p-3 sm:p-4">
                    <h3 className="line-clamp-2 text-sm font-semibold text-[#342B25]">
                      {productName}
                    </h3>

                    <p className="mt-2 text-sm font-semibold text-[#A66A45]">
                      {formatPrice(product?.price || product?.product?.price)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Save your favourite styles and products here."
            href="/shop"
            buttonText="Explore Products"
          />
        )}
      </section>

      <section>
        <SectionHeading
          title="Manage Your Account"
          description="Quick access to your account settings and services."
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-center gap-4 rounded-2xl border border-[#EDE5DC] bg-white p-4 transition hover:border-[#D7B79E] hover:shadow-sm sm:p-5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8F1E9] text-[#A66A45] transition group-hover:bg-[#A66A45] group-hover:text-white">
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-[#342B25]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-[#968B81]">{item.description}</p>
                </div>

                <ChevronRight size={19} className="shrink-0 text-[#B6A99D]" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#EDE5DC] bg-[#FFFCF8] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E8DE] text-[#A66A45]">
              <ShieldCheck size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-[#342B25]">Your Account Security</h3>
              <p className="mt-1 max-w-xl text-sm leading-6 text-[#8A8179]">
                Keep your account information updated and use a strong password.
              </p>
            </div>
          </div>

          <Link
            href="/account/dashboard?section=password"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#D8C6B5] px-4 py-3 text-sm font-semibold text-[#8B5738] transition hover:bg-[#F8F1E9]"
          >
            <LockKeyhole size={16} />
            Security Settings
          </Link>
        </div>
      </section>
    </div>
  );
}

// --------------------------------------------------
// WISHLIST SECTION
// --------------------------------------------------

function WishlistSection({ wishlistItems, removeFromWishlist }) {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <PageHeading
        eyebrow="Your Favourites"
        title="My Wishlist"
        description="All your favourite CLOTHS products saved in one place."
      />

      <div className="mb-6 rounded-2xl border border-[#EDE5DC] bg-white p-5">
        <p className="text-sm text-[#746A5E]">
          You have{" "}
          <span className="font-semibold text-[#A66A45]">
            {wishlistItems.length}
          </span>{" "}
          saved products.
        </p>
      </div>

      {wishlistItems.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Explore our collection and save products you love."
          href="/shop"
          buttonText="Explore Products"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {wishlistItems.map((product, index) => {
            const productId = getProductId(product);
            const productName = getProductName(product);

            return (
              <article
                key={productId ?? index}
                className="group overflow-hidden rounded-2xl border border-[#EDE5DC] bg-white"
              >
                <Link
                  href={productId ? `/products/${productId}` : "/shop"}
                  className="relative block aspect-[4/5] overflow-hidden bg-[#F7F3EE]"
                >
                  <img
                    src={getProductImage(product)}
                    alt={productName}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </Link>

                <div className="p-3 sm:p-4">
                  <h3 className="line-clamp-2 text-sm font-semibold text-[#342B25]">
                    {productName}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-[#A66A45]">
                    {formatPrice(product?.price || product?.product?.price)}
                  </p>

                  <div className="mt-4 flex flex-col gap-2">
                    <Link
                      href={productId ? `/products/${productId}` : "/shop"}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#342B25] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#A66A45]"
                    >
                      View Product
                      <ArrowUpRight size={14} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        if (productId !== undefined && productId !== null) {
                          removeFromWishlist(productId);
                        }
                      }}
                      className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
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

// --------------------------------------------------
// ADDRESS SECTION
// --------------------------------------------------

function AddressesSection({ customer, onCustomerUpdate }) {
  const [form, setForm] = useState({
    address: customer?.address || "",
    city: customer?.city || "",
    state: customer?.state || "",
    pincode: customer?.pincode || "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  useEffect(() => {
    setForm({
      address: customer?.address || "",
      city: customer?.city || "",
      state: customer?.state || "",
      pincode: customer?.pincode || "",
    });
  }, [customer]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setIsSaving(true);
    setMessage("");

    try {
      const response = await updateCustomerProfile(form);

      if (!response?.success) {
        throw new Error(response?.message || "Unable to save address.");
      }

      if (response.customer) {
        onCustomerUpdate(response.customer);
      } else {
        onCustomerUpdate({ ...customer, ...form });
      }

      setMessage("Your delivery address has been updated successfully.");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Unable to update address.");
      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <PageHeading
        eyebrow="Delivery Details"
        title="My Addresses"
        description="Manage your saved delivery address for a smoother checkout experience."
      />

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#EDE5DC] bg-white p-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8F1E9] text-[#A66A45]">
          <MapPin size={22} />
        </div>

        <div>
          <h2 className="font-semibold text-[#342B25]">
            Default Delivery Address
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#8A8179]">
            This address is stored in your customer profile and can be used during checkout.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#EDE5DC] bg-white p-5 sm:p-7"
      >
        <FormMessage message={message} type={messageType} />

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#51463E]">
            House / Street / Area
          </label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            rows={3}
            required
            placeholder="Enter your complete address"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#51463E]">
              City
            </label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              required
              placeholder="Enter city"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#51463E]">
              State
            </label>
            <input
              name="state"
              value={form.state}
              onChange={handleChange}
              required
              placeholder="Enter state"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#51463E]">
              PIN Code
            </label>
            <input
              name="pincode"
              value={form.pincode}
              onChange={handleChange}
              required
              maxLength={6}
              inputMode="numeric"
              pattern="[0-9]{6}"
              placeholder="6-digit PIN code"
              className={inputClass}
            />
          </div>
        </div>

        <div className="border-t border-[#F0EAE3] pt-5">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#342B25] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A66A45] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSaving ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {isSaving ? "Saving Address..." : "Save Address"}
          </button>
        </div>
      </form>

      <p className="mt-4 text-xs leading-5 text-[#968B81]">
        Note: Your current backend customer profile supports one saved address. Multiple saved addresses will require a separate address-management API.
      </p>
    </div>
  );
}

// --------------------------------------------------
// PROFILE SECTION
// --------------------------------------------------

function ProfileSection({ customer, onCustomerUpdate }) {
  const [form, setForm] = useState({
    name: customer?.name || "",
    phone: customer?.phone || "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  useEffect(() => {
    setForm({
      name: customer?.name || "",
      phone: customer?.phone || "",
    });
  }, [customer]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setIsSaving(true);
    setMessage("");

    try {
      const response = await updateCustomerProfile(form);

      if (!response?.success) {
        throw new Error(response?.message || "Unable to update profile.");
      }

      onCustomerUpdate(response.customer || { ...customer, ...form });

      setMessage("Your profile has been updated successfully.");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Unable to update profile.");
      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      setMessageType("error");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      setMessageType("error");
      event.target.value = "";
      return;
    }

    setIsUploading(true);
    setMessage("");

    try {
      const response = await uploadCustomerProfileImage(file);

      if (!response?.success) {
        throw new Error(response?.message || "Unable to upload image.");
      }

      onCustomerUpdate(response.customer || customer);

      setMessage("Profile picture updated successfully.");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Unable to upload profile picture.");
      setMessageType("error");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <PageHeading
        eyebrow="Personal Details"
        title="My Profile"
        description="View and update your personal information."
      />

      <div className="rounded-2xl border border-[#EDE5DC] bg-white p-5 sm:p-7">
        <FormMessage message={message} type={messageType} />

        <div className="mb-8 flex flex-col items-center gap-4 border-b border-[#F0EAE3] pb-7 sm:flex-row">
          <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#F8F1E9] text-[#A66A45]">
            {customer?.profileImage ? (
              <img
                src={customer.profileImage}
                alt={customer?.name || "Profile"}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound size={38} />
            )}

            {isUploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white">
                <RefreshCw size={22} className="animate-spin" />
              </div>
            )}
          </div>

          <div className="text-center sm:text-left">
            <h2 className="font-semibold text-[#342B25]">
              Profile Picture
            </h2>
            <p className="mt-1 text-xs text-[#968B81]">
              JPG, PNG or WEBP. Maximum 5 MB.
            </p>

            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#D8C6B5] px-4 py-2.5 text-sm font-semibold text-[#8B5738] transition hover:bg-[#F8F1E9]">
              <Camera size={16} />
              {isUploading ? "Uploading..." : "Change Picture"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#51463E]">
              Full Name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#51463E]">
              Email Address
            </label>
            <input
              value={customer?.email || ""}
              readOnly
              className={`${inputClass} cursor-not-allowed bg-[#F8F5F1]`}
            />
            <p className="mt-2 text-xs text-[#968B81]">
              Your registered email address cannot be changed here.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#51463E]">
              Phone Number
            </label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              className={inputClass}
            />
          </div>

          <div className="border-t border-[#F0EAE3] pt-5">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#342B25] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A66A45] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSaving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {isSaving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --------------------------------------------------
// PASSWORD SECTION
// --------------------------------------------------

function PasswordSection() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (form.newPassword.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setMessage("New password and confirm password do not match.");
      setMessageType("error");
      return;
    }

    setIsSaving(true);

    try {
      const response = await changeCustomerPassword(
        form.currentPassword,
        form.newPassword
      );

      if (!response?.success) {
        throw new Error(response?.message || "Unable to change password.");
      }

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setMessage(
        response.message || "Your password has been changed successfully."
      );

      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Unable to change password.");
      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  };

  const passwordType = showPasswords ? "text" : "password";

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeading
        eyebrow="Account Security"
        title="Change Password"
        description="Update your password regularly to keep your CLOTHS account secure."
      />

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#EDE5DC] bg-white p-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8F1E9] text-[#A66A45]">
          <ShieldCheck size={22} />
        </div>

        <div>
          <h2 className="font-semibold text-[#342B25]">
            Keep your account secure
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#8A8179]">
            Use a strong password that you do not use on other websites.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#EDE5DC] bg-white p-5 sm:p-7"
      >
        <FormMessage message={message} type={messageType} />

        {[
          {
            name: "currentPassword",
            label: "Current Password",
            placeholder: "Enter current password",
          },
          {
            name: "newPassword",
            label: "New Password",
            placeholder: "Enter new password",
          },
          {
            name: "confirmPassword",
            label: "Confirm New Password",
            placeholder: "Confirm new password",
          },
        ].map((field) => (
          <div key={field.name}>
            <label className="mb-2 block text-sm font-semibold text-[#51463E]">
              {field.label}
            </label>

            <div className="relative">
              <input
                type={passwordType}
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                required
                autoComplete="off"
                placeholder={field.placeholder}
                className={`${inputClass} pr-12`}
              />

              <button
                type="button"
                onClick={() => setShowPasswords((previous) => !previous)}
                aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#968B81] hover:text-[#A66A45]"
              >
                {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        ))}

        <div className="border-t border-[#F0EAE3] pt-5">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#342B25] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A66A45] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSaving ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <LockKeyhole size={17} />
            )}
            {isSaving ? "Updating Password..." : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
}

// --------------------------------------------------
// MAIN DASHBOARD PAGE
// --------------------------------------------------

export default function DashboardPage({
  customer: initialCustomer,
  activeSection: requestedSection = "overview",
}) {
  const searchParams = useSearchParams();

  const {
    wishlistItems,
    removeFromWishlist,
  } = useWishlist();

  const [customer, setCustomer] = useState(initialCustomer || null);
  const [customerLoading, setCustomerLoading] = useState(!initialCustomer);
  const [customerError, setCustomerError] = useState("");

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  const validSections = [
    "overview",
    "wishlist",
    "addresses",
    "profile",
    "password",
  ];

  // URL query parameter is the primary source for the selected section.
  const urlSection = searchParams.get("section");

  const activeSection = validSections.includes(urlSection)
    ? urlSection
    : validSections.includes(requestedSection)
      ? requestedSection
      : "overview";

  // Load customer from layout prop or verify through API.
  useEffect(() => {
    let isMounted = true;

    const loadCustomer = async () => {
      if (initialCustomer) {
        setCustomer(initialCustomer);
        setCustomerError("");
        setCustomerLoading(false);
        return;
      }

      try {
        setCustomerLoading(true);
        setCustomerError("");

        const response = await getCustomerProfile();

        if (!response?.success || !response?.customer) {
          throw new Error(
            response?.message || "Unable to load customer information."
          );
        }

        if (isMounted) {
          setCustomer(response.customer);
        }
      } catch (error) {
        if (isMounted) {
          setCustomer(null);
          setCustomerError(
            error?.message || "Unable to load your account."
          );
        }
      } finally {
        if (isMounted) {
          setCustomerLoading(false);
        }
      }
    };

    loadCustomer();

    return () => {
      isMounted = false;
    };
  }, [initialCustomer]);

  // Fetch customer orders.
  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      try {
        setOrdersLoading(true);
        setOrdersError("");

        const response = await getCustomerOrders();

        if (!isMounted) return;

        if (!response?.success) {
          throw new Error(
            response?.message || "Unable to load your orders."
          );
        }

        const orderData =
          response.orders ||
          response.data?.orders ||
          response.data ||
          [];

        setOrders(Array.isArray(orderData) ? orderData : []);
      } catch (error) {
        if (!isMounted) return;

        setOrders([]);
        setOrdersError(
          error?.message || "Unable to load your orders."
        );
      } finally {
        if (isMounted) {
          setOrdersLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  const safeWishlistItems = useMemo(
    () => (Array.isArray(wishlistItems) ? wishlistItems : []),
    [wishlistItems]
  );

  const updateCustomer = (updatedCustomer) => {
    setCustomer(updatedCustomer);
  };

  // Customer loading state.
  if (customerLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <RefreshCw
          size={30}
          className="animate-spin text-[#A66A45]"
        />
      </div>
    );
  }

  // Customer error state.
  if (!customer) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
        <AlertCircle size={32} className="text-[#A66A45]" />

        <h2 className="mt-4 text-lg font-semibold text-[#342B25]">
          Unable to load your account
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-[#746A5E]">
          {customerError || "Please login again to access your dashboard."}
        </p>

        <Link
          href="/account"
          className="mt-5 rounded-xl bg-[#342B25] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#A66A45]"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      {activeSection !== "overview" && (
        <Link
          href="/account/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8B735B] transition hover:text-[#1A1716]"
        >
          <ArrowLeft size={15} />
          Back to Overview
        </Link>
      )}

      {activeSection === "overview" && (
        <OverviewSection
          customer={customer}
          orders={orders}
          ordersLoading={ordersLoading}
          ordersError={ordersError}
          wishlistItems={safeWishlistItems}
        />
      )}

      {activeSection === "wishlist" && (
        <WishlistSection
          wishlistItems={safeWishlistItems}
          removeFromWishlist={removeFromWishlist}
        />
      )}

      {activeSection === "addresses" && (
        <AddressesSection
          customer={customer}
          onCustomerUpdate={updateCustomer}
        />
      )}

      {activeSection === "profile" && (
        <ProfileSection
          customer={customer}
          onCustomerUpdate={updateCustomer}
        />
      )}

      {activeSection === "password" && (
        <PasswordSection />
      )}
    </div>
  );
}
