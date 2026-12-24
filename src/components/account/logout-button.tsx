"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function CustomerLogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/conta/sair", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-2 text-xs text-sand-300/70 hover:text-gold-200"
    >
      <LogOut className="h-3.5 w-3.5" />
      Sair
    </button>
  );
}
