export type DiscountLabelStyle = "INLINE" | "CIRCLE" | "RIBBON" | "PILL" | "STAR";

export type DiscountLabelData = {
  labelStyle: DiscountLabelStyle;
  labelBgColor: string;
  labelTextColor: string;
  name: string;
};

// A etiqueta INLINE não é um badge de canto — ela é renderizada como texto
// pela própria página (mantém o comportamento atual). As demais aparecem
// sobrepostas no canto superior esquerdo da imagem do produto/kit.
export function DiscountCornerBadge({ rule }: { rule: DiscountLabelData | null | undefined }) {
  if (!rule || rule.labelStyle === "INLINE") return null;

  const { labelStyle, labelBgColor, labelTextColor, name } = rule;

  if (labelStyle === "CIRCLE") {
    return (
      <div
        className="absolute left-3 top-3 z-10 flex h-14 w-14 items-center justify-center rounded-full text-center text-[11px] font-bold leading-tight shadow-lg"
        style={{ backgroundColor: labelBgColor, color: labelTextColor }}
      >
        {name}
      </div>
    );
  }

  if (labelStyle === "RIBBON") {
    return (
      <div className="pointer-events-none absolute left-0 top-0 z-10 h-24 w-24 overflow-hidden">
        <div
          className="absolute -left-[38px] top-[18px] w-[150px] -rotate-45 py-1 text-center text-[11px] font-bold shadow-md"
          style={{ backgroundColor: labelBgColor, color: labelTextColor }}
        >
          {name}
        </div>
      </div>
    );
  }

  if (labelStyle === "STAR") {
    return (
      <div className="absolute left-3 top-3 z-10 flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 rounded-md" style={{ backgroundColor: labelBgColor }} />
        <span
          className="absolute inset-0 rotate-45 rounded-md"
          style={{ backgroundColor: labelBgColor }}
        />
        <span
          className="relative z-10 text-center text-[10px] font-bold leading-tight"
          style={{ color: labelTextColor }}
        >
          {name}
        </span>
      </div>
    );
  }

  // PILL
  return (
    <div
      className="absolute left-3 top-3 z-10 max-w-[70%] rounded-full px-3 py-1 text-center text-xs font-bold shadow-md"
      style={{ backgroundColor: labelBgColor, color: labelTextColor }}
    >
      {name}
    </div>
  );
}
