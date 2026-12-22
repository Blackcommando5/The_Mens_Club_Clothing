import Link from "next/link";
import { notFound } from "next/navigation";

const POLICY_MAP = {
  shipping: {
    title: "SHIPPING POLICY (INDIA)",
    updated: "UPDATED DEC 2026",
    sections: [
      {
        heading: "Dispatch Timelines",
        body: "Orders placed before 2:00 PM IST Monday–Saturday dispatch the same day from our Mumbai or Bengaluru fulfillment hubs.",
      },
      {
        heading: "Delivery Windows & Rates",
        body: "Express shipping is FREE on all orders above ₹2,499 (₹149 flat fee below). Metro PIN codes receive delivery in 2–3 business days; rest of India in 4–6 business days.",
      },
      {
        heading: "COD & Tracking",
        body: "Cash on Delivery is available on eligible PIN codes. Every parcel includes a live Delhivery, Blue Dart, or Shiprocket AWB tracking link via email & SMS.",
      },
    ],
  },
  returns: {
    title: "RETURNS & 7-DAY SIZE EXCHANGES",
    updated: "UPDATED DEC 2026",
    sections: [
      {
        heading: "7-Day Free Size Exchange",
        body: "Unworn men's clothing (shirts, tees, overshirts, cargos, denim, joggers, jackets) with original tags intact may be exchanged for another size within 7 days of delivery at no extra fee.",
      },
      {
        heading: "Refund Processing",
        body: "Approved refunds return to the original Razorpay payment source (UPI / Card / Net Banking) within 5–7 business days after quality check at our hub.",
      },
      {
        heading: "Non-Returnable Items",
        body: "Garments showing wear, perfume, alterations, or missing hang-tags cannot be accepted for return.",
      },
    ],
  },
  privacy: {
    title: "PRIVACY POLICY",
    updated: "UPDATED DEC 2026",
    sections: [
      {
        heading: "Data We Collect",
        body: "We collect only the name, phone, email, and delivery address required to fulfill your clothing orders, calculate GST, and deliver support.",
      },
      {
        heading: "Payment Security",
        body: "Payments are processed securely via PCI-DSS compliant Razorpay gateways. We never store raw card numbers, CVVs, or UPI PINs.",
      },
      {
        heading: "Account Deletion",
        body: "Email concierge@themensclub.in at any time to request export or anonymization of your personal data.",
      },
    ],
  },
  terms: {
    title: "TERMS OF SERVICE",
    updated: "UPDATED DEC 2026",
    sections: [
      {
        heading: "Pricing & GST",
        body: "All prices shown on THE_MENS_CLUB India are in INR (₹) and inclusive of applicable Apparel GST (5% ≤ ₹1,000; 12% > ₹1,000 per piece).",
      },
      {
        heading: "Limited Drops & Stock",
        body: "Numbered archive pieces are reserved upon checkout confirmation. In the rare event of a warehouse discrepancy, a full instant refund is issued.",
      },
      {
        heading: "Governing Law",
        body: "These terms are governed by the laws of India, with jurisdiction in Mumbai, Maharashtra.",
      },
    ],
  },
} as const;

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = POLICY_MAP[slug as keyof typeof POLICY_MAP];
  if (!doc) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 lg:px-8">
      <div className="border-b border-[#2e2e2e] pb-6">
        <p className="font-mono text-[11px] font-bold tracking-widest text-[#d6ff00]">
          LEGAL &amp; GOVERNANCE // {doc.updated}
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
          {doc.title}
        </h1>
        <div className="mt-5 flex flex-wrap gap-2">
          {Object.keys(POLICY_MAP).map((key) => (
            <Link
              key={key}
              href={`/policies/${key}`}
              className={`border px-3 py-1.5 font-mono text-[10px] font-bold uppercase ${
                key === slug
                  ? "border-[#d6ff00] bg-[#d6ff00] text-[#101010]"
                  : "border-[#2e2e2e] bg-[#191919] text-neutral-300"
              }`}
            >
              {key}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 space-y-5">
        {doc.sections.map((s, i) => (
          <section key={s.heading} className="border border-[#2e2e2e] bg-[#191919] p-6">
            <p className="font-mono text-[10px] text-[#d6ff00]">
              0{i + 1} // {s.heading.toUpperCase()}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-neutral-300">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
