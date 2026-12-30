import Link from "next/link";
import { cn } from "@/lib/cn";
import { SidebarNavLink } from "./sidebar-nav-link";
import { SidebarNavGroup } from "./sidebar-nav-group";

export type SidebarNavItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
  /** Só marca como ativo em correspondência exata (ex: a página inicial de uma seção). */
  exact?: boolean;
  /** Quando presente, o item vira um grupo expansível com estes submenus. */
  children?: SidebarNavItem[];
};

export function Sidebar({
  logoHref,
  logoLabel,
  items,
  footer,
}: {
  logoHref: string;
  logoLabel: string;
  items: SidebarNavItem[];
  footer?: React.ReactNode;
}) {
  return (
    <aside
      className={cn(
        "flex min-h-screen w-64 shrink-0 flex-col border-r border-wine-900/10 bg-ink-900 text-sand-100",
      )}
    >
      <Link
        href={logoHref}
        className="flex items-center gap-3 border-b border-sand-100/10 px-6 py-6"
      >
        <span className="flex h-14 items-center rounded-lg bg-sand-100 px-2 py-1.5 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Universo Particular" className="h-full w-auto object-contain" />
        </span>
        <span className="font-display text-lg tracking-wide text-gold-200">
          {logoLabel}
        </span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) =>
          item.children ? (
            <SidebarNavGroup key={item.href} item={item} />
          ) : (
            <SidebarNavLink key={item.href} item={item} />
          ),
        )}
      </nav>

      {footer ? (
        <div className="border-t border-sand-100/10 px-4 py-4">{footer}</div>
      ) : null}
    </aside>
  );
}
