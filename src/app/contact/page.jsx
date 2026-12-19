import { FiMessageCircle } from "react-icons/fi";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import ContactInfoStrip from "@/components/ContactInfoStrip";

export const metadata = {
  title: "Contact",
  description: "Get in touch with the Kurti Cove team.",
};

export default function ContactPage() {
  return (
    <main className="flex-1 bg-white">
      <section className="mx-auto max-w-[1120px] px-5 pb-8 pt-8 sm:px-8 sm:pb-10">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-[#756a6e]">
          <Link href="/" className="transition hover:text-[#781d4f]">Home</Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <span className="text-[#271d22]">Contact Us</span>
        </nav>
        <h1 className="font-serif text-3xl font-medium text-[#271d22] sm:text-4xl">
          We&apos;d Love to Hear From You
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#756a6e]">
          Whether it&apos;s a question about an order, a product query, or just a hello, we&apos;re here to help.
        </p>
      </section>

      <div className="bg-[#fafafa] px-5 py-6 sm:px-8 sm:py-8">
        <ContactInfoStrip />
      </div>

      <section className="mx-auto grid max-w-[1120px] gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
        <ContactForm />
        <aside className="h-fit rounded-sm border border-[#e4d8dc] bg-white p-6 sm:p-8">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f2f3] text-[#781d4f]">
            <FiMessageCircle size={20} />
          </span>
          <h2 className="mt-5 font-serif text-2xl text-[#271d22]">Quick Contact</h2>
          <div className="mt-5 space-y-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#756a6e]">Call / WhatsApp</p>
              <p className="mt-1 font-medium text-[#271d22]">+91 6396XXXX91</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#756a6e]">Email</p>
              <a href="mailto:hs31XXXX@gmail.com" className="mt-1 inline-block font-medium text-[#781d4f] hover:underline">
                hs31XXXX@gmail.com
              </a>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#756a6e]">Instagram</p>
              <a href="https://instagram.com/kurticove" target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-medium text-[#781d4f] hover:underline">
                @kurticove
              </a>
            </div>
          </div>
          <p className="mt-6 border-t border-[#e4d8dc] pt-4 text-xs leading-5 text-[#756a6e]">
            This storefront is a preview; the contact form does not send messages yet. Please don&apos;t include personal or payment information.
          </p>
        </aside>
      </section>
    </main>
  );
}
