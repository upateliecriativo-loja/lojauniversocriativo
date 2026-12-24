"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";

export function KitBuilderRuleToggle({
  ruleId,
  isActive,
}: {
  ruleId: string;
  isActive: boolean;
}) {
  const router = useRouter();

  async function handleClick() {
    if (isActive) return;
    await fetch(`/api/admin/discount-rules/${ruleId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isKitBuilderRule: true }),
    });
    router.refresh();
  }

  if (isActive) {
    return (
      <span className="rounded-full bg-gold-400/20 px-3 py-1 text-xs font-medium text-wine-700">
        Em uso
      </span>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        "rounded-full px-3 py-1 text-xs font-medium text-ink-900/50 hover:text-wine-700",
      )}
    >
      usar esta
    </button>
  );
}
