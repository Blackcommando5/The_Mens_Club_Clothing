import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#101010] px-4 text-center text-white">
      <p className="font-mono text-xs font-bold tracking-widest text-[#d6ff00]">
        ERROR 404 // ARCHIVE NOT FOUND
      </p>
      <h1 className="mt-2 font-display text-6xl font-bold">PIECE NOT FOUND</h1>
      <p className="mt-3 max-w-md text-sm text-neutral-400">
        This page or garment doesn&apos;t exist in Drop 04. Return to the main men&apos;s
        clothing catalog.
      </p>
      <div className="mt-7 flex gap-3">
        <Link
          href="/"
          className="bg-[#d6ff00] px-6 py-3 font-mono text-xs font-bold text-[#101010]"
        >
          GO HOME
        </Link>
        <Link
          href="/shop"
          className="border border-[#404040] bg-[#191919] px-6 py-3 font-mono text-xs font-bold text-white"
        >
          SHOP CATALOG
        </Link>
      </div>
    </div>
  );
}
