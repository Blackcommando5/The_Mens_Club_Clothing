import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="border-t border-[#e5e5e5] bg-[#fafafa] pb-20 lg:pb-0">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="inline-flex flex-col items-start gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="The Men's Club — Only For Men"
              className="h-24 w-auto object-contain"
            />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-neutral-500">
            Dark luxury men&apos;s clothing and technical streetwear engineered for India.
            Shirts, tees, denim, cargos &amp; outerwear.
          </p>
          <Link
            href="/admin"
            className="mt-5 inline-flex border border-[#e5e5e5] bg-[#f5f5f5] px-3 py-1.5 font-mono text-[11px] font-semibold text-black transition hover:border-black"
          >
            ADMIN PORTAL →
          </Link>
        </div>

        <div>
          <h3 className="font-mono text-xs font-bold tracking-wider text-black">
            COLLECTIONS
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-neutral-500">
            <li><Link href="/shop" className="hover:text-black">Latest Drops</Link></li>
            <li><Link href="/shop?category=oversized-tees" className="hover:text-black">Oversized T-Shirts</Link></li>
            <li><Link href="/shop?category=shirts" className="hover:text-black">Casual Shirts &amp; Overshirts</Link></li>
            <li><Link href="/shop?category=cargos" className="hover:text-black">Cargo Pants &amp; Baggy Denim</Link></li>
            <li><Link href="/shop?category=outerwear" className="hover:text-black">Jackets &amp; Bombers</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs font-bold tracking-wider text-black">
            CLIENT SERVICES
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-neutral-500">
            <li><Link href="/track" className="hover:text-black">Track Order</Link></li>
            <li><Link href="/policies/returns" className="hover:text-black">Size Exchanges &amp; Returns</Link></li>
            <li><Link href="/policies/shipping" className="hover:text-black">Shipping Policy (India)</Link></li>
            <li><Link href="/policies/privacy" className="hover:text-black">Privacy &amp; Terms</Link></li>
            <li><Link href="/support" className="hover:text-black">Support Concierge</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs font-bold tracking-wider text-black">
            SECURE PAYMENTS (INDIA)
          </h3>
          <p className="mt-4 font-mono text-xs leading-relaxed text-neutral-500">
            UPI // RAZORPAY // VISA // MASTERCARD // RUPAY // NET BANKING // COD
          </p>
          <p className="mt-4 font-mono text-[11px] text-neutral-500">
            GST-INCLUSIVE PRICING • DISPATCHED FROM MUMBAI &amp; BENGALURU
          </p>
        </div>
      </div>

      <div className="border-t border-[#e5e5e5] px-4 py-5 text-center font-mono text-[11px] tracking-wider text-neutral-500">
        © 2026 THE_MENS_CLUB INDIA. ALL RIGHTS RESERVED.
      </div>
    </footer>
  );
}
