"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#101010] px-4 text-center text-white">
      <p className="font-mono text-xs font-bold tracking-widest text-[#ef4444]">
        SYSTEM ERROR // UNEXPECTED INTERRUPTION
      </p>
      <h1 className="mt-2 font-display text-5xl font-bold sm:text-6xl">
        SOMETHING BROKE
      </h1>
      <p className="mt-3 max-w-md text-sm text-neutral-400">
        Try refreshing the view or return to the men&apos;s clothing archive.
      </p>
      <div className="mt-7 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="bg-[#d6ff00] px-6 py-3 font-mono text-xs font-bold text-[#101010]"
        >
          TRY AGAIN
        </button>
        <Link
          href="/"
          className="border border-[#404040] bg-[#191919] px-6 py-3 font-mono text-xs font-bold text-white"
        >
          GO HOME
        </Link>
      </div>
    </div>
  );
}
