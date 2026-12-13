"use client";

import Link from "next/link";
import Image from "next/image";
import { Poppins } from "next/font/google";
import { FiArrowRight } from "react-icons/fi";
import { FaInstagram, FaFacebookF, FaYoutube, FaXTwitter } from "react-icons/fa6";
import ToastButton from "@/components/ToastButton";
import { usePathname } from "next/navigation";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const columns = [
  {
    title: "Explore",
    links: [
      { label: "New Arrivals", href: "/shop?collection=new-arrivals" },
      { label: "Best Sellers", href: "/shop?collection=best-sellers" },
      { label: "Sale", href: "/shop?collection=on-sale" },
      { label: "Kurtis", href: "/shop" },
      { label: "Co-ords", href: "/shop/co-ord-kurti-sets" },
      { label: "Suits", href: "/shop/embroidered-kurties" },
      { label: "Festive", href: "/shop/festive-kurtis" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Track Order", href: "/contact" },
      { label: "Return Policy", href: "/contact" },
      { label: "Shipping Policy", href: "/contact" },
      { label: "Privacy Policy", href: "/contact" },
      { label: "Terms & Conditions", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/contact" },
      { label: "Contact Us", href: "/contact" },
      { label: "Careers", href: "/contact" },
      { label: "Sitemap", href: "/shop" },
    ],
  },
];

const socials = [
  { label: "Instagram", href: "https://instagram.com", Icon: FaInstagram },
  { label: "Facebook", href: "https://facebook.com", Icon: FaFacebookF },
  { label: "YouTube", href: "https://youtube.com", Icon: FaYoutube },
  { label: "X", href: "https://x.com", Icon: FaXTwitter },
];

const payments = [
  {
    label: "UPI",
    image:
      "https://res.cloudinary.com/arerzgij/image/upload/f_auto,q_auto/v1790331658/ecommerce/icons/upi-icon.webp",
  },
  {
    label: "PhonePe",
    image:
      "https://res.cloudinary.com/arerzgij/image/upload/f_auto,q_auto/v1790331658/ecommerce/icons/phonepe-icon.webp",
  },
  {
    label: "Google Pay",
    image:
      "https://res.cloudinary.com/arerzgij/image/upload/f_auto,q_auto/v1790331657/ecommerce/icons/google-pay-icon.webp",
  },
];

export default function Footer() {
  const isHomePage = usePathname() === "/";

  return (
    <footer className={`${poppins.className} ${isHomePage ? "bg-[#131313]" : "bg-[#321326]"} text-[#cbbcc3]`}>
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-12 sm:px-7 sm:pt-16 lg:px-10">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr_1.3fr] md:gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <p className="font-serif text-2xl text-white">
              Kurti<span className="italic">Cove</span>
            </p>
            <p className="mt-4 max-w-65 text-xs leading-6">
              Handpicked ethnic wear for every woman.
              <br />
              Authentic Indian fashion delivered to your door.
            </p>

            <div className="mt-5 flex gap-3">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-[#e2d5dc] transition hover:border-white hover:bg-white hover:text-[#43142d]"
                >
                  <Icon size={12} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                {col.title}
              </h4>
              <ul className="space-y-3 text-[13px]">
                {col.links.map((label) => (
                  <li key={label.label}>
                    <Link href={label.href} className="transition hover:text-white">
                      {label.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Newsletter */}
          <div className="col-span-2 md:col-span-1">
            <h4 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
              Newsletter
            </h4>
            <p className="text-xs leading-5">
              Get special discounts and new arrivals straight to your inbox.
            </p>

            <div className="mt-5 flex overflow-hidden rounded-full border border-white/20 bg-white/5">
              <input
                type="email"
                placeholder="Your email address"
                className="w-full bg-transparent px-4 py-3 text-xs text-white placeholder:text-[#b6a4ad] outline-none"
              />
              <ToastButton
                toastTitle="Newsletter signup is not available yet."
                aria-label="Subscribe"
                className="px-4 text-white transition hover:text-[#e8bacb]"
              >
                <FiArrowRight size={14} />
              </ToastButton>
            </div>

            <h4 className="mb-4 mt-7 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
              We Accept
            </h4>
            <div className="flex flex-wrap gap-2">
              {payments.map(({ label, image }) => (
                <span
                  key={label}
                  className="flex h-10 min-w-[50px] items-center justify-center rounded-sm border border-white/15 bg-white/5 px-3"
                >
                  <Image src={image} alt={label} width={18} height={18} />
                </span>
              ))}
              <span className="flex h-10 min-w-[62px] items-center justify-center rounded-sm border border-white/15 bg-white/5 px-3 text-sm font-bold italic tracking-wide text-[#eee6ea]">
                VISA
              </span>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 text-[10px] text-[#a9939f] md:flex-row md:justify-between">
          <p>© 2026 Kurti Cove. All Rights Reserved.</p>
          <p>kurticove.in is the only official website of Kurti Cove.</p>
        </div>
      </div>
    </footer>
  );
}