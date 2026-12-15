const contactDetails = [
  {
    label: "Location",
    primary: "123 Vikas Nagar, Panipat",
    secondary: "Haryana 132103, India",
  },
  {
    label: "Call / WhatsApp",
    primary: "+91 6396XXXX91",
    secondary: "Mon–Sat, 9 AM – 7 PM",
  },
  {
    label: "Email",
    primary: "hs31XXXX@gmail.com",
    secondary: "We reply within 24 hours",
  },
  {
    label: "Store Hours",
    primary: "Mon – Sat",
    secondary: "9:00 AM – 7:00 PM",
  },
];

export default function ContactInfoStrip() {
  return (
    <section
      aria-label="Contact and store information"
      className="mx-auto grid max-w-[1120px] grid-cols-1 border-l border-t border-[#dedede] bg-white sm:grid-cols-2 lg:grid-cols-4"
    >
      {contactDetails.map((detail) => (
        <div
          key={detail.label}
          className="flex min-h-28 flex-col items-center justify-center border-b border-r border-[#dedede] px-4 py-5 text-center"
        >
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#777]">
            {detail.label}
          </h2>
          <p className="mt-2 text-sm font-semibold text-black">{detail.primary}</p>
          <p className="mt-1 text-xs text-[#777]">{detail.secondary}</p>
        </div>
      ))}
    </section>
  );
}
