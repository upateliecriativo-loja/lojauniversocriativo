import { User, Package, MapPin, Heart } from "lucide-react";
import { Sidebar, type SidebarNavItem } from "@/components/layout/sidebar";
import { CustomerLogoutButton } from "@/components/account/logout-button";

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
        footer={<CustomerLogoutButton />}
      />
      <main className="flex-1 bg-sand-50">
        <div className="mx-auto max-w-5xl px-8 py-10">{children}</div>
      </main>
    </div>
  );
}
