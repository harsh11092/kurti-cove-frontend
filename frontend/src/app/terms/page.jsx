"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";

export default function TermsPage() {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);

  const handleAccept = () => {
    if (!accepted) return;

    // Save frontend terms acceptance
    sessionStorage.setItem("cloths-terms-accepted", "true");

    // Return to account page
    router.push("/account?termsAccepted=true");
  };

  return (
    <main className="min-h-screen bg-[#FAF7F2] px-5 py-12 text-[#1A1716] sm:px-8">
      <div className="mx-auto max-w-4xl">

        {/* Back */}
        <Link
          href="/account"
          className="mb-10 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[2px] text-[#746A5E] transition hover:text-[#A88965]"
        >
          <ArrowLeft size={16} />
          Back to Account
        </Link>

        {/* Header */}
        <div className="mb-10 border-b border-[#DED5C9] pb-8">
          <div className="mb-5 flex items-center gap-3">
            <ShieldCheck className="text-[#A88965]" size={28} />

            <span className="text-xs font-semibold uppercase tracking-[3px] text-[#A88965]">
              CLOTHS — Customer Agreement
            </span>
          </div>

          <h1 className="mb-4 text-4xl font-light tracking-tight sm:text-5xl">
            Terms & Conditions
          </h1>

          <p className="max-w-2xl text-sm leading-7 text-[#746A5E]">
            Please read these terms carefully before creating an account
            or using the CLOTHS website. By accepting these terms, you
            agree to follow the policies mentioned below.
          </p>

          <p className="mt-4 text-xs text-[#9A8D7D]">
            Last Updated: December 2026
          </p>
        </div>

        {/* Terms Sections */}
        <div className="space-y-9">

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              01. Introduction
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              Welcome to CLOTHS. These Terms & Conditions govern your use
              of our website, products and services. By accessing or
              purchasing from our website, you agree to these terms.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              02. Account Registration
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              You must provide accurate and complete information when
              creating an account. You are responsible for maintaining
              the confidentiality of your login credentials and for
              activities performed through your account.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              03. Products & Pricing
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              We aim to display accurate product descriptions, images
              and prices. Product colours may vary slightly depending
              on your screen. Prices and product availability may change
              without prior notice.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              04. Orders & Payments
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              Orders are subject to product availability and confirmation.
              Customers must provide correct billing and delivery details.
              Available payment methods will be displayed during checkout.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              05. Shipping & Delivery
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              Delivery estimates are provided for guidance and may vary
              depending on the delivery location, courier service and
              other circumstances. Customers should provide a complete
              and accurate shipping address.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              06. Returns & Refunds
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              Return and refund requests will be handled according to
              the applicable CLOTHS return policy. Product condition,
              eligibility and the return period may affect approval.
              Please check the published return policy before placing
              an order.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              07. Privacy & Personal Information
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              Information provided by customers may be used to process
              orders, manage accounts and provide customer support.
              Personal information should be handled according to our
              applicable Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              08. Prohibited Activities
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              Customers must not misuse the website, attempt unauthorized
              access, provide fraudulent information or engage in
              activities that disrupt the website or its services.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              09. Changes to Terms
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              CLOTHS may update these terms when necessary. Updated
              terms will be published on this page. Continued use of
              the website after changes means you agree to the updated
              terms where applicable.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">
              10. Contact Us
            </h2>

            <p className="text-sm leading-7 text-[#746A5E]">
              If you have questions about these Terms & Conditions,
              please contact our support team through the Contact page.
            </p>

            <Link
              href="/contact"
              className="mt-3 inline-block text-xs font-semibold uppercase tracking-[2px] text-[#A88965] underline underline-offset-4"
            >
              Contact CLOTHS
            </Link>
          </section>

        </div>

        {/* Acceptance */}
        <div className="mt-12 border-t border-[#DED5C9] pt-8">

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#A88965]"
            />

            <span className="text-sm leading-6 text-[#746A5E]">
              I have read and agree to the CLOTHS Terms & Conditions.
              I understand the policies mentioned on this page.
            </span>
          </label>

          <button
            type="button"
            onClick={handleAccept}
            disabled={!accepted}
            className="mt-7 flex w-full items-center justify-center gap-3 bg-[#342D27] px-8 py-4 text-xs font-semibold uppercase tracking-[2px] text-white transition hover:bg-[#A88965] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            <CheckCircle2 size={16} />

            Accept & Continue
          </button>

        </div>

      </div>
    </main>
  );
}
