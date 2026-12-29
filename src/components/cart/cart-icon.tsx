"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";

export function CartIcon() {
  const { totalItems } = useCart();
  const [bump, setBump] = useState(false);
  const prevCount = useRef(totalItems);

  useEffect(() => {
    const increased = totalItems > prevCount.current;
    prevCount.current = totalItems;
    if (!increased) return;
    setBump(true);
    const timeout = setTimeout(() => setBump(false), 500);
    return () => clearTimeout(timeout);
  }, [totalItems]);

  return (
    <Link
      href="/carrinho"
      className="relative rounded-full p-2 text-ink-900/70 hover:bg-wine-900/5 hover:text-wine-700"
      aria-label="Carrinho"
    >
      <ShoppingBag
        className={bump ? "h-5 w-5 animate-cart-bump" : "h-5 w-5"}
        strokeWidth={2.5}
      />
      {totalItems > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-wine-700 px-1 text-[10px] font-semibold leading-none text-gold-100">
          {totalItems}
        </span>
      ) : null}
    </Link>
  );
}
