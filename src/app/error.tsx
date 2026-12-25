"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-black">
      <p className="font-mono text-xs font-bold tracking-widest text-black">
        SYSTEM ERROR // UNEXPECTED INTERRUPTION
      </p>
      <h1 className="mt-2 font-display text-5xl font-bold sm:text-6xl">
        SOMETHING BROKE
      </h1>
      <p className="mt-3 max-w-md text-sm text-neutral-500">
        Try refreshing the view or return to the men&apos;s clothing archive.
      </p>
      <div className="mt-7 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="bg-black px-6 py-3 font-mono text-xs font-bold text-white"
        >
          TRY AGAIN
        </button>
        <Link
          href="/"
          className="border border-[#bdbdbd] bg-[#f5f5f5] px-6 py-3 font-mono text-xs font-bold text-black"
        >
          GO HOME
        </Link>
      </div>
    </div>
  );
}
