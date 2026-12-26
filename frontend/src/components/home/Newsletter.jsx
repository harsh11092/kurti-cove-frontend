"use client";

import { useState } from "react";
import { toast } from "sonner";

export default function Newsletter() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    toast.success("Thank you for subscribing!");
    setEmail("");
  };

  return (
    <section className="bg-[#EAE1D7] px-5 py-20 md:px-10">
      <div className="mx-auto max-w-4xl text-center">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#A88965]">
          Stay In Style
        </p>

        <h2 className="text-3xl font-semibold tracking-tight text-[#1A1716] md:text-5xl">
          A Little CLOTHS in Your Inbox
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-600 md:text-base">
          Subscribe to receive updates about new arrivals, exclusive
          collections and special offers.
        </p>

        <form
          onSubmit={handleSubscribe}
          className="mx-auto mt-9 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="min-w-0 flex-1 border border-[#D2C5B8] bg-white px-5 py-4 text-sm text-[#1A1716] outline-none transition focus:border-[#1A1716]"
          />

          <button
            type="submit"
            className="bg-[#1A1716] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#A88965]"
          >
            Subscribe
          </button>
        </form>

        <p className="mt-5 text-xs text-gray-500">
          By subscribing, you agree to receive updates from CLOTHS.
        </p>
      </div>
    </section>
  );
}
