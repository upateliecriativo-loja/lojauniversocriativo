import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { CarrinhoContent } from "@/components/cart/carrinho-content";

export default function CarrinhoPage() {
  return (
    <>
      <StorefrontHeader />
      <main className="flex-1">
        <CarrinhoContent />
      </main>
      <StorefrontFooter />
    </>
  );
}
