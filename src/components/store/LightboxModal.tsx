"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export function LightboxModal({
  open,
  images,
  activeIndex,
  title,
  onChangeIndex,
  onClose,
}: {
  open: boolean;
  images: string[];
  activeIndex: number;
  title: string;
  onChangeIndex: (i: number) => void;
  onClose: () => void;
}) {
  if (!open) return null;

  const prev = () => onChangeIndex((activeIndex - 1 + images.length) % images.length);
  const next = () => onChangeIndex((activeIndex + 1) % images.length);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95 p-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close zoom"
        className="absolute right-4 top-4 z-10 border border-[#404040] bg-[#191919] p-2.5 text-white hover:border-[#d6ff00] hover:text-[#d6ff00]"
      >
        <X className="h-5 w-5" />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous image"
            className="absolute left-4 top-1/2 z-10 -translate-y-1/2 border border-[#404040] bg-[#191919] p-2.5 text-white hover:border-[#d6ff00]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next image"
            className="absolute right-4 top-1/2 z-10 -translate-y-1/2 border border-[#404040] bg-[#191919] p-2.5 text-white hover:border-[#d6ff00]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div className="relative h-[85vh] w-full max-w-3xl">
        <Image
          src={images[activeIndex] ?? images[0]}
          alt={title}
          fill
          className="object-contain"
        />
      </div>
      <div className="absolute bottom-5 font-mono text-xs text-neutral-400">
        {title.toUpperCase()} // {activeIndex + 1} / {images.length}
      </div>
    </div>
  );
}
