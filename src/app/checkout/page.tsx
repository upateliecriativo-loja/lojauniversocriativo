import { StorefrontHeader } from "@/components/storefront/header";
import { StorefrontFooter } from "@/components/storefront/footer";
import { CheckoutContent } from "@/components/checkout/checkout-content";

export default function CheckoutPage() {
  return (
    <>
      <StorefrontHeader />
      <main className="flex-1">
        <CheckoutContent />
      </main>
      <StorefrontFooter />
    </>
  );
}
