"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiLock, FiShield } from "react-icons/fi";
import { useCart } from "@/lib/cartStore";
import { endDemoSession, useDemoSession } from "@/lib/demoAuthStore";
import { showToast } from "@/lib/toast";

function CheckoutSkeleton() {
  return (
    <main
      role="status"
      aria-label="Checking your demo login"
      className="mx-auto min-h-[60vh] w-full max-w-[1280px] flex-1 px-4 py-10 sm:px-7 lg:px-10"
    >
      <span className="sr-only">Checking your demo login</span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-8 w-56 rounded bg-[#eee8eb]" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="h-96 rounded bg-[#eee8eb]" />
          <div className="h-72 rounded bg-[#eee8eb]" />
        </div>
      </div>
    </main>
  );
}

export default function CheckoutContent() {
  const router = useRouter();
  const session = useDemoSession();
  const cart = useCart();
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  useEffect(() => {
    if (session === null) {
      router.replace("/login?next=%2Fcheckout");
    }
  }, [router, session]);

  const submitOrder = (event) => {
    event.preventDefault();
    showToast(
      "info",
      "Checkout is a preview only. No order or payment has been processed."
    );
  };

  if (session === undefined || session === null) return <CheckoutSkeleton />;

  if (cart.length === 0) {
    return (
      <main className="mx-auto flex min-h-[60vh] w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-7">
        <h1 className="font-serif text-3xl text-[#271d22]">Your bag is empty</h1>
        <p className="mt-3 text-sm text-[#756a6e]">
          Add an item to your bag before starting checkout.
        </p>
        <Link
          href="/shop"
          className="mt-7 rounded-full bg-[#781d4f] px-7 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-[1280px] flex-1 px-4 pb-16 pt-9 sm:px-7 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e9e1e2] pb-6">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a14d72]">
            Secure your edit
          </p>
          <h1 className="font-serif text-3xl font-medium text-[#271d22] sm:text-4xl">
            Checkout
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#756a6e]">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#781d4f] text-[10px] font-semibold text-white">
            1
          </span>
          <span>Bag</span>
          <span className="mx-1 h-px w-7 bg-[#e1d6da]" />
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#781d4f] text-[10px] font-semibold text-white">
            2
          </span>
          <span className="font-medium text-[#43142d]">Checkout</span>
        </div>
      </div>

      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <form
          onSubmit={submitOrder}
          className="space-y-7 border border-[#e9e1e2] bg-white p-5 sm:p-7"
        >
          <section>
            <h2 className="font-serif text-xl text-[#271d22]">
              Contact information
            </h2>
            <label
              htmlFor="checkout-email"
              className="mb-2 mt-5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#756a6e]"
            >
              Email address
            </label>
            <input
              id="checkout-email"
              type="email"
              name="email"
              autoComplete="email"
              defaultValue={session.email}
              required
              className="h-12 w-full rounded-sm border border-[#e4d8dc] px-4 text-sm outline-none transition focus:border-[#781d4f]"
            />
          </section>

          <section className="border-t border-[#e9e1e2] pt-6">
            <h2 className="font-serif text-xl text-[#271d22]">
              Delivery address
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#756a6e]">
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  className="mt-2 h-12 w-full rounded-sm border border-[#e4d8dc] px-4 text-sm font-normal normal-case tracking-normal text-[#271d22] outline-none focus:border-[#781d4f]"
                />
              </label>
              <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#756a6e]">
                Phone number
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  pattern="[0-9+() -]{8,16}"
                  className="mt-2 h-12 w-full rounded-sm border border-[#e4d8dc] px-4 text-sm font-normal normal-case tracking-normal text-[#271d22] outline-none focus:border-[#781d4f]"
                />
              </label>
              <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#756a6e] sm:col-span-2">
                Address
                <input
                  name="address"
                  autoComplete="street-address"
                  required
                  className="mt-2 h-12 w-full rounded-sm border border-[#e4d8dc] px-4 text-sm font-normal normal-case tracking-normal text-[#271d22] outline-none focus:border-[#781d4f]"
                />
              </label>
              <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#756a6e]">
                City
                <input
                  name="city"
                  autoComplete="address-level2"
                  required
                  className="mt-2 h-12 w-full rounded-sm border border-[#e4d8dc] px-4 text-sm font-normal normal-case tracking-normal text-[#271d22] outline-none focus:border-[#781d4f]"
                />
              </label>
              <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#756a6e]">
                State
                <input
                  name="state"
                  autoComplete="address-level1"
                  required
                  className="mt-2 h-12 w-full rounded-sm border border-[#e4d8dc] px-4 text-sm font-normal normal-case tracking-normal text-[#271d22] outline-none focus:border-[#781d4f]"
                />
              </label>
              <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#756a6e]">
                PIN code
                <input
                  name="postalCode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  className="mt-2 h-12 w-full rounded-sm border border-[#e4d8dc] px-4 text-sm font-normal normal-case tracking-normal text-[#271d22] outline-none focus:border-[#781d4f]"
                />
              </label>
              <label className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#756a6e]">
                Country
                <input
                  name="country"
                  autoComplete="country-name"
                  defaultValue="India"
                  required
                  className="mt-2 h-12 w-full rounded-sm border border-[#e4d8dc] px-4 text-sm font-normal normal-case tracking-normal text-[#271d22] outline-none focus:border-[#781d4f]"
                />
              </label>
            </div>
          </section>

          <section className="border-t border-[#e9e1e2] pt-6">
            <h2 className="font-serif text-xl text-[#271d22]">Payment</h2>
            <p className="mt-3 rounded-sm bg-[#f8f2f3] p-4 text-sm leading-6 text-[#756a6e]">
              Payment is not connected in this preview. Submitting this form
              will not place an order or collect payment details.
            </p>
          </section>

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#781d4f] text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#43142d]"
          >
            <FiLock size={14} aria-hidden="true" />
            Continue to payment
          </button>
        </form>

        <aside className="h-fit border border-[#e9e1e2] bg-white p-5 sm:p-6 lg:sticky lg:top-36">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-medium text-[#271d22]">
              Order summary
            </h2>
            <button
              type="button"
              onClick={() => {
                endDemoSession();
                router.replace("/login?next=%2Fcheckout");
              }}
              className="text-[10px] text-[#781d4f] underline underline-offset-2"
            >
              Sign out
            </button>
          </div>
          <p className="mt-2 text-xs text-[#756a6e]">
            Demo session · {session.email}
          </p>
          <div className="mt-5 divide-y divide-[#e9e1e2] border-y border-[#e9e1e2]">
            {cart.map((item) => (
              <div
                key={`${item.slug}-${item.size}`}
                className="flex gap-3 py-4"
              >
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-sm bg-[#f0e9e9]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-medium leading-5 text-[#271d22]">
                    {item.name}
                  </p>
                  <p className="mt-1 text-[10px] text-[#756a6e]">
                    Size {item.size} · Qty {item.quantity}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[#271d22]">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-between text-sm text-[#756a6e]">
            <span>Subtotal</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
          <div className="mt-4 flex justify-between border-t border-[#e9e1e2] pt-4 text-sm font-semibold text-[#271d22]">
            <span>Total</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[11px] leading-5 text-[#8b7c82]">
            <FiShield className="shrink-0 text-[#781d4f]" aria-hidden="true" />
            Order and payment processing are disabled in this demo.
          </p>
          <Link
            href="/cart"
            className="mt-5 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#781d4f] hover:underline"
          >
            <FiArrowLeft size={14} aria-hidden="true" />
            Return to bag
          </Link>
        </aside>
      </div>
    </main>
  );
}
