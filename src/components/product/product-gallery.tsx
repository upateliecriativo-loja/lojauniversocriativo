"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { DiscountCornerBadge, type DiscountLabelData } from "@/components/storefront/discount-label";

type GalleryImage = {
  url: string;
  alt: string | null;
};

export function ProductGallery({
  images,
  productName,
  discountRule,
}: {
  images: GalleryImage[];
  productName: string;
  discountRule?: DiscountLabelData | null;
}) {
  const [index, setIndex] = useState(0);

  if (images.length === 0) {
    return <div className="aspect-square rounded-2xl bg-sand-100" />;
  }

  const current = images[index];

  function goTo(newIndex: number) {
    setIndex((newIndex + images.length) % images.length);
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={current.alt ?? productName}
          className="h-full w-full object-cover"
        />
        <DiscountCornerBadge rule={discountRule} />

        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Foto anterior"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-ink-900/60 text-sand-100 backdrop-blur hover:bg-ink-900/80"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Próxima foto"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-ink-900/60 text-sand-100 backdrop-blur hover:bg-ink-900/80"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="mt-3 flex gap-3">
          {images.map((image, i) => (
            <button
              key={image.url + i}
              type="button"
              onClick={() => setIndex(i)}
              className={cn(
                "h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors",
                i === index ? "border-wine-700" : "border-transparent hover:border-wine-900/20",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={image.alt ?? `${productName} - foto ${i + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
