"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    // Demo form submission. Connect a backend or email service to send messages.
    setTimeout(() => {
      toast.success("Thank you! Your message has been received.");
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <main className="min-h-screen bg-[#FAF7F2] text-[#1A1716]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#E9E3DA] px-6 py-20 text-center sm:py-28">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[4px] text-[#8B735B]">
          We'd Love To Hear From You
        </p>

        <h1 className="font-serif text-4xl sm:text-6xl">
          Get In Touch
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#746A5E] sm:text-base">
          Have a question, need styling advice, or simply want to say hello?
          We're always happy to connect with you.
        </p>
      </section>

      {/* Contact Content */}
      <section className="mx-auto grid max-w-7xl gap-14 px-6 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-24">
        {/* Contact Information */}
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[3px] text-[#A88965]">
            Contact Information
          </p>

          <h2 className="font-serif text-3xl sm:text-4xl">
            Let's Start a Conversation
          </h2>

          <p className="mt-5 max-w-md text-sm leading-7 text-[#746A5E]">
            Our team is here to help with orders, products, returns, and
            anything else you need. Reach out and we'll be happy to assist.
          </p>

          <div className="mt-10 space-y-8">
            <div className="flex gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#E9E3DA]">
                <Mail size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Email Us</h3>
                <p className="mt-2 text-sm text-[#746A5E]">
                  clothssupport@gmail.com
                </p>
              </div>
            </div>

            <div className="flex gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#E9E3DA]">
                <Phone size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Call Us</h3>
                <p className="mt-2 text-sm text-[#746A5E]">
                  +91 63XXXXXX91
                </p>
              </div>
            </div>

            <div className="flex gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#E9E3DA]">
                <MapPin size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Visit Us</h3>
                <p className="mt-2 text-sm text-[#746A5E]">
                  Jaipur, Rajasthan, India
                </p>
              </div>
            </div>

            <div className="flex gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#E9E3DA]">
                <Clock size={20} />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Working Hours</h3>
                <p className="mt-2 text-sm text-[#746A5E]">
                  Monday – Saturday
                  <br />
                  10:00 AM – 7:00 PM
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white p-7 shadow-sm sm:p-10">
          <h2 className="font-serif text-2xl sm:text-3xl">
            Send Us a Message
          </h2>

          <p className="mt-3 text-sm text-[#746A5E]">
            Fill out the form below and we'll get back to you.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                  Full Name <span className="text-red-700">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  required
                  className="w-full border border-[#E9E3DA] bg-[#FAF7F2] px-4 py-4 text-sm outline-none transition focus:border-[#A88965]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                  Email Address <span className="text-red-700">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Your email"
                  required
                  className="w-full border border-[#E9E3DA] bg-[#FAF7F2] px-4 py-4 text-sm outline-none transition focus:border-[#A88965]"
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                  Phone Number <span className="text-red-700">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Your phone number"
                  className="w-full border border-[#E9E3DA] bg-[#FAF7F2] px-4 py-4 text-sm outline-none transition focus:border-[#A88965]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                  Subject <span className="text-red-700">*</span>
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="How can we help?"
                  className="w-full border border-[#E9E3DA] bg-[#FAF7F2] px-4 py-4 text-sm outline-none transition focus:border-[#A88965]"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                Your Message <span className="text-red-700">*</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows={6}
                required
                className="w-full resize-none border border-[#E9E3DA] bg-[#FAF7F2] px-4 py-4 text-sm outline-none transition focus:border-[#A88965]"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-3 bg-[#1A1716] px-8 py-4 text-xs font-semibold uppercase tracking-[2px] text-white transition hover:bg-[#A88965] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? "Sending..." : "Send Message"}
              <Send size={15} />
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}