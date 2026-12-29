import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatCents } from "@/lib/format";
import { FavoriteButton } from "@/components/storefront/favorite-button";

type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  basePriceCents: number;
  images: { url: string; alt: string | null }[];
};

export function ProductCard({
  product,
  isFavorited = false,
  loggedIn = false,
}: {
  product: ProductCardData;
  isFavorited?: boolean;
  loggedIn?: boolean;
}) {
  const image = product.images[0];

  return (
    <Link
      href={`/produto/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-wine-900/10 bg-white shadow-sm transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-sand-100">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={image.alt ?? product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : null}
        <FavoriteButton
          productId={product.id}
          initialFavorited={isFavorited}
          loggedIn={loggedIn}
          className="absolute right-3 top-3"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-display text-base font-semibold text-ink-900">{product.name}</p>
        <p className="mt-1 text-sm text-ink-900/60">
          a partir de <span className="font-semibold text-wine-700">{formatCents(product.basePriceCents)}</span>
        </p>
        <div className="mt-auto pt-4">
          <span className="flex items-center justify-center gap-1 whitespace-nowrap rounded-full bg-wine-700 px-3 py-2 text-xs font-medium text-gold-100 transition-colors group-hover:bg-wine-800 sm:gap-1.5 sm:px-4 sm:text-sm">
            Personalizar produto
            <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
