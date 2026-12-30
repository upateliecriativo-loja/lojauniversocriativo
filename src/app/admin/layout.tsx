import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Layers,
  Tag,
  Settings,
  Store,
  Sparkles,
  ClipboardList,
  Ticket,
  Palette,
  LayoutTemplate,
  Truck,
} from "lucide-react";
import { Sidebar, type SidebarNavItem } from "@/components/layout/sidebar";
import { LogoutButton } from "@/components/admin/logout-button";

const iconClass = "h-4 w-4 shrink-0";

const navItems: SidebarNavItem[] = [
  { href: "/admin", label: "Dashboard", icon: <LayoutDashboard className={iconClass} />, exact: true },
  { href: "/admin/pedidos", label: "Pedidos", icon: <ClipboardList className={iconClass} /> },
  { href: "/admin/produtos", label: "Produtos", icon: <Package className={iconClass} /> },
  { href: "/admin/categorias", label: "Categorias", icon: <FolderTree className={iconClass} /> },
  { href: "/admin/kits", label: "Kits", icon: <Layers className={iconClass} /> },
  { href: "/admin/acabamentos", label: "Acabamentos", icon: <Sparkles className={iconClass} /> },
  { href: "/admin/cupons", label: "Cupons", icon: <Ticket className={iconClass} /> },
  {
    href: "/admin/configuracoes",
    label: "Configurações",
    icon: <Settings className={iconClass} />,
    children: [
      { href: "/admin/configuracoes", label: "Geral", icon: <Palette className={iconClass} />, exact: true },
      { href: "/admin/configuracoes/pagina", label: "Página", icon: <LayoutTemplate className={iconClass} /> },
      { href: "/admin/configuracoes/frete", label: "Frete", icon: <Truck className={iconClass} /> },
      {
        href: "/admin/configuracoes/descontos",
        label: "Regras de Desconto",
        icon: <Tag className={iconClass} />,
      },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full">
      <Sidebar
        logoHref="/admin"
        logoLabel="Painel Admin"
        items={navItems}
        footer={
          <div className="space-y-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-xs text-sand-300/70 hover:text-gold-200"
            >
              <Store className="h-3.5 w-3.5" />
              Ver loja
            </Link>
            <LogoutButton />
          </div>
        }
      />
      <main className="flex-1 bg-sand-50">
        <div className="mx-auto max-w-6xl px-4 py-10">{children}</div>
      </main>
    </div>
  );
}
