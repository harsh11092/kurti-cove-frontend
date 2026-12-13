"use client";

import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft, FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import { saveCart, useCart } from "@/lib/cartStore";
import { showToast } from "@/lib/toast";

export default function CartContent() {
  const cart = useCart();
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const updateQuantity = (item, quantity) => {
    try {
      saveCart(
        cart.map((entry) =>
          entry.slug === item.slug && entry.size === item.size
            ? { ...entry, quantity }
            : entry
        )
      );
      showToast("success", "Cart quantity updated.");
    } catch {
      showToast("error", "Could not update your cart.");
    }
  };

  const removeItem = (item) => {
    try {
      saveCart(
        cart.filter(
          (entry) => entry.slug !== item.slug || entry.size !== item.size
        )
      );
      showToast("success", "Item removed from your bag.");
    } catch {
      showToast("error", "Could not remove this item from your bag.");
    }
  };

  return (
    <main className="mx-auto min-h-[60vh] w-full max-w-[1280px] flex-1 px-4 pb-16 pt-9 sm:px-7 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e9e1e2] pb-6">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a14d72]">Your edit, almost yours</p>
          <h1 className="font-serif text-3xl font-medium text-[#271d22] sm:text-4xl">Your shopping bag</h1>
        </div>
        {cart.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-[#756a6e]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#781d4f] text-[10px] font-semibold text-white">1</span>
            <span className="font-medium text-[#43142d]">Bag</span>
            <span className="mx-1 h-px w-7 bg-[#e1d6da]" />
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e1d6da] text-[10px]">2</span>
            <span>Checkout</span>
          </div>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="mx-auto flex max-w-lg flex-col items-center py-20 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#f7edf0] text-[#781d4f]">
            <FiShoppingBag size={30} strokeWidth={1.4} />
          </span>
          <h2 className="mt-6 font-serif text-2xl text-[#271d22]">Your bag is waiting for a little love</h2>
          <p className="mt-2 text-sm leading-6 text-[#756a6e]">Browse our latest edits and find something you can’t wait to wear.</p>
          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#781d4f] px-7 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#43142d]"
          >
            <FiArrowLeft size={15} /> Continue shopping
          </Link>
        </div>
      ) : (
        <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <div>
            <p className="mb-4 text-xs text-[#756a6e]">{cart.length} {cart.length === 1 ? "style" : "styles"} in your bag</p>
            <div className="divide-y divide-[#e9e1e2] border-y border-[#e9e1e2] bg-white">
            {cart.map((item) => (
              <article
                key={`${item.slug}-${item.size}`}
                className="flex gap-4 p-4 sm:gap-6 sm:p-6"
              >
                <Link
                  href={`/product/${item.slug}`}
                  className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-sm bg-[#f0e9e9] sm:w-32"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="128px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col py-1">
                  <Link
                    href={`/product/${item.slug}`}
                    className="line-clamp-2 text-sm font-medium leading-6 text-[#271d22] transition hover:text-[#781d4f]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-2 text-xs text-[#756a6e]">Size: <span className="font-semibold text-[#43383d]">{item.size}</span></p>
                  <p className="mt-2 text-sm font-semibold text-[#271d22]">
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <div className="flex h-9 items-center overflow-hidden rounded-full border border-[#e4d8dc]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        disabled={item.quantity <= 1}
                        onClick={() => updateQuantity(item, item.quantity - 1)}
                        className="flex h-full w-9 items-center justify-center text-[#756a6e] transition hover:bg-[#f8f2f3] disabled:text-neutral-300"
                      >
                        <FiMinus size={13} />
                      </button>
                      <span className="min-w-7 text-center text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateQuantity(item, item.quantity + 1)}
                        className="flex h-full w-9 items-center justify-center text-[#756a6e] transition hover:bg-[#f8f2f3]"
                      >
                        <FiPlus size={13} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      aria-label={`Remove ${item.name} from your bag`}
                      title={`Remove ${item.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#8b7c82] transition hover:bg-[#f8f2f3] hover:text-[#a33355]"
                    >
                      <FiTrash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
            </div>
          </div>

          <aside className="h-fit rounded-sm border border-[#e9e1e2] bg-white p-5 sm:p-6 lg:sticky lg:top-36">
            <h2 className="font-serif text-xl font-medium text-[#271d22]">
              Order summary
            </h2>
            <div className="mt-5 flex justify-between text-sm text-[#756a6e]">
              <span>Subtotal</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
            <div className="mt-4 flex justify-between border-t border-[#e9e1e2] pt-4 text-sm font-semibold text-[#271d22]">
              <span>Total</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
            <Link
              href="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#781d4f] py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#43142d]"
            >
              Continue to checkout
            </Link>
            <p className="mt-3 text-center text-[11px] leading-5 text-[#8b7c82]">
              Login is required to continue. Order and payment processing are in preview mode.
            </p>
            <Link href="/shop" className="mt-5 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#781d4f] hover:underline">
              <FiArrowLeft size={14} /> Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
