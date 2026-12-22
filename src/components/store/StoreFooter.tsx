import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="border-t border-[#2e2e2e] bg-[#141414] pb-20 lg:pb-0">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="font-display text-2xl font-bold tracking-tight text-white">
            THE_MENS_CLUB
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-neutral-400">
            Dark luxury men&apos;s clothing and technical streetwear engineered for India.
            Shirts, tees, denim, cargos &amp; outerwear.
          </p>
          <Link
            href="/admin"
            className="mt-5 inline-flex border border-[#2e2e2e] bg-[#191919] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#d6ff00] transition hover:border-[#d6ff00]"
          >
            ADMIN PORTAL →
          </Link>
        </div>

        <div>
          <h3 className="font-mono text-xs font-bold tracking-wider text-white">
            COLLECTIONS
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
            <li><Link href="/shop" className="hover:text-[#d6ff00]">Latest Drops</Link></li>
            <li><Link href="/shop?category=oversized-tees" className="hover:text-[#d6ff00]">Oversized T-Shirts</Link></li>
            <li><Link href="/shop?category=shirts" className="hover:text-[#d6ff00]">Casual Shirts &amp; Overshirts</Link></li>
            <li><Link href="/shop?category=cargos" className="hover:text-[#d6ff00]">Cargo Pants &amp; Baggy Denim</Link></li>
            <li><Link href="/shop?category=outerwear" className="hover:text-[#d6ff00]">Jackets &amp; Bombers</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs font-bold tracking-wider text-white">
            CLIENT SERVICES
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
            <li><Link href="/account" className="hover:text-[#d6ff00]">Track Order</Link></li>
            <li><Link href="/policies/returns" className="hover:text-[#d6ff00]">Size Exchanges &amp; Returns</Link></li>
            <li><Link href="/policies/shipping" className="hover:text-[#d6ff00]">Shipping Policy (India)</Link></li>
            <li><Link href="/policies/privacy" className="hover:text-[#d6ff00]">Privacy &amp; Terms</Link></li>
            <li><Link href="/support" className="hover:text-[#d6ff00]">Support Concierge</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs font-bold tracking-wider text-white">
            SECURE PAYMENTS (INDIA)
          </h3>
          <p className="mt-4 font-mono text-xs leading-relaxed text-neutral-400">
            UPI // RAZORPAY // VISA // MASTERCARD // RUPAY // NET BANKING // COD
          </p>
          <p className="mt-4 font-mono text-[11px] text-neutral-500">
            GST-INCLUSIVE PRICING • DISPATCHED FROM MUMBAI &amp; BENGALURU
          </p>
        </div>
      </div>

      <div className="border-t border-[#2e2e2e] px-4 py-5 text-center font-mono text-[11px] tracking-wider text-neutral-500">
        © 2026 THE_MENS_CLUB INDIA. ALL RIGHTS RESERVED.
      </div>
    </footer>
  );
}
