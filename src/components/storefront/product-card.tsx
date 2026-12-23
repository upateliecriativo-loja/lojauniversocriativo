import Link from "next/link";
import { formatCents } from "@/lib/format";

type ProductCardData = {
  slug: string;
  name: string;
  basePriceCents: number;
  images: { url: string; alt: string | null }[];
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const image = product.images[0];

  return (
    <Link
      href={`/produto/${product.slug}`}
      className="group overflow-hidden rounded-2xl border border-wine-900/10 bg-white shadow-sm transition-shadow hover:shadow-lg"
    >
      <div className="aspect-square overflow-hidden bg-sand-100">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={image.alt ?? product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : null}
      </div>
      <div className="p-4">
        <p className="font-display text-base text-ink-900">{product.name}</p>
        <p className="mt-1 text-sm text-wine-700">
          a partir de {formatCents(product.basePriceCents)}
        </p>
      </div>
    </Link>
  );
}
