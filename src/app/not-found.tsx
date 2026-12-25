import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-black">
      <p className="font-mono text-xs font-bold tracking-widest text-black">
        ERROR 404 // ARCHIVE NOT FOUND
      </p>
      <h1 className="mt-2 font-display text-6xl font-bold">PIECE NOT FOUND</h1>
      <p className="mt-3 max-w-md text-sm text-neutral-500">
        This page or garment doesn&apos;t exist in Drop 04. Return to the main men&apos;s
        clothing catalog.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          href="/"
          className="bg-black px-6 py-3 font-mono text-xs font-bold text-white"
        >
          GO HOME
        </Link>
        <Link
          href="/shop"
          className="border border-[#bdbdbd] bg-[#f5f5f5] px-6 py-3 font-mono text-xs font-bold text-black"
        >
          SHOP CATALOG
        </Link>
      </div>
    </div>
  );
}
