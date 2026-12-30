"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import type { SidebarNavItem } from "./sidebar";
import { SidebarNavLink } from "./sidebar-nav-link";

function isActive(pathname: string | null, item: SidebarNavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname?.startsWith(`${item.href}/`);
}

export function SidebarNavGroup({ item }: { item: SidebarNavItem }) {
  const pathname = usePathname();
  const childActive = Boolean(item.children?.some((child) => isActive(pathname, child)));
  const [open, setOpen] = useState(childActive);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
          childActive ? "text-gold-100" : "text-sand-200/80 hover:bg-sand-100/5 hover:text-gold-100",
        )}
      >
        {item.icon}
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>

      {open ? (
        <div className="ml-4 mt-1 space-y-1 border-l border-sand-100/10 pl-3">
          {item.children!.map((child) => (
            <SidebarNavLink key={child.href} item={child} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
