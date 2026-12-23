import { User, Package, MapPin, Heart, LogOut } from "lucide-react";
import { Sidebar, type SidebarNavItem } from "@/components/layout/sidebar";

const iconClass = "h-4 w-4 shrink-0";

const navItems: SidebarNavItem[] = [
  { href: "/conta", label: "Minha conta", icon: <User className={iconClass} />, exact: true },
  { href: "/conta/pedidos", label: "Meus pedidos", icon: <Package className={iconClass} /> },
  { href: "/conta/enderecos", label: "Endereços", icon: <MapPin className={iconClass} /> },
  { href: "/conta/favoritos", label: "Favoritos", icon: <Heart className={iconClass} /> },
];

export default function ContaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full">
      <Sidebar
        logoHref="/"
        logoLabel="Minha Conta"
        items={navItems}
        footer={
          <button className="flex items-center gap-2 text-xs text-sand-300/70 hover:text-gold-200">
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        }
      />
      <main className="flex-1 bg-sand-50">
        <div className="mx-auto max-w-5xl px-8 py-10">{children}</div>
      </main>
    </div>
  );
}
