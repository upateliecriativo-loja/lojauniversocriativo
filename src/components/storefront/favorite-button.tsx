"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { cn } from "@/lib/cn";

export function FavoriteButton({
  productId,
  initialFavorited,
  loggedIn,
  className,
}: {
  productId: string;
  initialFavorited: boolean;
  loggedIn: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [pending, startTransition] = useTransition();

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (pending) return;

    if (!loggedIn) {
      router.push("/conta");
      return;
    }

    const next = !favorited;
    setFavorited(next);
    startTransition(async () => {
      try {
        if (next) {
          await fetch("/api/favoritos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId }),
          });
        } else {
          await fetch(`/api/favoritos/${productId}`, { method: "DELETE" });
        }
        router.refresh();
      } catch {
        setFavorited(!next);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={favorited ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      aria-pressed={favorited}
      className={cn(
        "rounded-full bg-white/90 p-2 text-ink-900/60 shadow-sm backdrop-blur transition hover:bg-white disabled:opacity-60",
        className,
      )}
    >
      <Heart
        className={cn("h-4 w-4", favorited && "fill-wine-700 text-wine-700")}
      />
    </button>
  );
}
