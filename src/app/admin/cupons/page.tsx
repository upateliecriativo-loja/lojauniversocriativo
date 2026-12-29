import { prisma } from "@/lib/prisma";
import { CouponForm } from "@/components/admin/coupon-form";

export const dynamic = "force-dynamic";

export default async function CouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="font-display text-3xl text-wine-800">Cupons de desconto</h1>
      <p className="mt-1 text-ink-900/60">
        Crie códigos que o cliente digita no checkout. O percentual é aplicado
        somente sobre o valor dos produtos — o frete nunca é descontado.
      </p>

      <div className="mt-8">
        <CouponForm coupons={coupons} />
      </div>
    </div>
  );
}
