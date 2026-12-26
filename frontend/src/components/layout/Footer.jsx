import Link from "next/link";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Collection", href: "/category/all" },
  { name: "Contact", href: "/contact" },
];

const supportLinks = [
  { name: "My Account", href: "/account" },
  { name: "Shopping Cart", href: "/cart" },
  { name: "Checkout", href: "/checkout" },
  { name: "FAQs", href: "/faq" },
];

export default function Footer() {
  return (
    <footer className="bg-[#1A1716] px-5 pt-16 text-white md:px-10 lg:px-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 pb-14 sm:grid-cols-2 lg:grid-cols-4">

        {/* Brand */}
        <div>
          <Link href="/" className="text-3xl font-bold tracking-[0.2em]">
            CLOTHS<span className="text-[#C8A97E]">.</span>
          </Link>

          <p className="mt-6 max-w-xs text-sm leading-7 text-gray-400">
            Discover your personal style with CLOTHS.
            Explore timeless fashion, modern essentials
            and everyday elegance.
          </p>

          <div className="mt-7 flex gap-3">
            {["Instagram", "Facebook", "Tik Tok"].map((social) => (
              <a
                key={social}
                href="#"
                aria-label={social}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-xs transition hover:border-[#C8A97E] hover:bg-[#C8A97E] hover:text-[#1A1716]"
              >
                {social.charAt(0)}
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-[#C8A97E]">
            Quick Links
          </h3>

          <ul className="space-y-4">
            {quickLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-gray-400 transition hover:text-white"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Support */}
        <div>
          <h3 className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-[#C8A97E]">
            Customer Support
          </h3>

          <ul className="space-y-4">
            {supportLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-gray-400 transition hover:text-white"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-[#C8A97E]">
            Get In Touch
          </h3>

          <div className="space-y-4 text-sm text-gray-400">
            <p>Email: clothssupport@gmai..com</p>
            <p>Phone: +91 63XXXXXX91</p>
            <p>Location: India</p>
          </div>

          <p className="mt-7 text-xs leading-6 text-gray-500">
            Fashion is not just what you wear.
            It is how you express yourself.
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-gray-500">
            © 2026 CLOTHS. All rights reserved.
          </p>

          <p className="text-xs text-gray-500">
            Designed with care for your style.
          </p>
        </div>
      </div>
    </footer>
  );
}
