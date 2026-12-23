"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import type { SidebarNavItem } from "./sidebar";

export function SidebarNavLink({ item }: { item: SidebarNavItem }) {
  const pathname = usePathname();
  const active = item.exact
    ? pathname === item.href
    : pathname === item.href || pathname?.startsWith(`${item.href}/`);

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
        active
          ? "bg-gradient-to-r from-wine-700/80 to-wine-700/40 text-gold-100 shadow-inner"
          : "text-sand-200/80 hover:bg-sand-100/5 hover:text-gold-100",
      )}
    >
      {item.icon}
      <span>{item.label}</span>
    </Link>
  );
}
