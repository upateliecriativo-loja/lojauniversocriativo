"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";

export function ProductRowActions({
  productId,
  active,
}: {
  productId: string;
  active: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggleActive() {
    setLoading(true);
    await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    router.refresh();
    setLoading(false);
  }

  async function handleDelete() {
    if (!confirm("Excluir este produto? Essa ação não pode ser desfeita.")) return;
    setLoading(true);
    await fetch(`/api/admin/products/${productId}`, { method: "DELETE" });
    router.refresh();
    setLoading(false);
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={toggleActive}
        disabled={loading}
        className={cn(
          "rounded-full px-3 py-1 text-xs font-medium",
          active ? "bg-wine-700/10 text-wine-700" : "bg-sand-200 text-ink-900/50",
        )}
      >
        {active ? "Ativo" : "Inativo"}
      </button>
      <button
        onClick={handleDelete}
        disabled={loading}
        className="text-ink-900/40 hover:text-wine-700"
        aria-label="Excluir produto"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
