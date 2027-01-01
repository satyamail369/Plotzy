"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";

export function PropertyImageCarousel({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const previous = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setActiveIndex((index) => (index - 1 + images.length) % images.length);
  };

  const next = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setActiveIndex((index) => (index + 1) % images.length);
  };

  if (!images.length) {
    return (
      <img
        src="/default-property.svg"
        alt={`${title} - default property image`}
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  }

  return (
    <div
      className="absolute inset-0"
      onTouchStart={(event) => setTouchStart(event.touches[0]?.clientX ?? null)}
      onTouchEnd={(event) => {
        if (touchStart === null || images.length < 2) return;
        const delta = event.changedTouches[0]?.clientX - touchStart;
        if (delta > 40) setActiveIndex((index) => (index - 1 + images.length) % images.length);
        if (delta < -40) setActiveIndex((index) => (index + 1) % images.length);
        setTouchStart(null);
      }}
    >
      <img
        src={images[activeIndex]}
        alt={`${title} photo ${activeIndex + 1}`}
        className="h-full w-full object-cover"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = "/default-property.svg";
        }}
      />

      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous property photo"
            onClick={previous}
            className="absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow hover:bg-white"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Next property photo"
            onClick={next}
            className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow hover:bg-white"
          >
            <ChevronRight size={20} />
          </button>
          <span className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white">
            <Images size={13} />
            {activeIndex + 1}/{images.length}
          </span>
        </>
      )}
    </div>
  );
}
