"use client";

import { FiArrowRight } from "react-icons/fi";
import { showToast } from "@/lib/toast";

export default function ContactForm() {
  const submitForm = (event) => {
    event.preventDefault();
    showToast("warning", "This preview form is not connected. Your message was not sent.");
  };

  return (
    <form onSubmit={submitForm} className="space-y-5">
      <div>
        <h2 className="font-serif text-3xl font-medium text-[#271d22]">Send Us a Message</h2>
        <p className="mt-2 text-sm text-[#756a6e]">Share your question with us.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-medium text-[#43383d]">
          Full Name *
          <input required name="name" autoComplete="name" className="mt-2 w-full border border-[#e4d8dc] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#781d4f]" placeholder="Name" />
        </label>
        <label className="text-xs font-medium text-[#43383d]">
          Phone
          <input type="tel" name="phone" autoComplete="tel" className="mt-2 w-full border border-[#e4d8dc] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#781d4f]" placeholder="Your phone number" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-medium text-[#43383d]">
          Email Address *
          <input required type="email" name="email" autoComplete="email" className="mt-2 w-full border border-[#e4d8dc] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#781d4f]" placeholder="you@example.com" />
        </label>
        <label className="text-xs font-medium text-[#43383d]">
          Subject *
          <input required name="subject" className="mt-2 w-full border border-[#e4d8dc] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#781d4f]" placeholder="How can we help?" />
        </label>
      </div>
      <label className="block text-xs font-medium text-[#43383d]">
        Message *
        <textarea required name="message" rows={5} className="mt-2 w-full resize-y border border-[#e4d8dc] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#781d4f]" placeholder="Tell us a little more..." />
      </label>
      <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-[#781d4f] px-7 py-3.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#43142d]">
        Send message <FiArrowRight size={15} />
      </button>
    </form>
  );
}
