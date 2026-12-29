export type DiscountLabelStyle = "INLINE" | "CIRCLE" | "RIBBON" | "PILL" | "STAR";

export type DiscountLabelData = {
  labelStyle: DiscountLabelStyle;
  labelBgColor: string;
  labelTextColor: string;
  labelIconSize?: number;
  labelFontSize?: number;
  name: string;
};

const DEFAULT_ICON_SIZE = 56; // px — tamanho de referência usado no desenho original do CIRCLE/STAR
const DEFAULT_FONT_SIZE = 11; // px

// A etiqueta INLINE não é um badge de canto — ela é renderizada como texto
// pela própria página (mantém o comportamento atual). As demais aparecem
// sobrepostas no canto superior esquerdo da imagem do produto/kit.
export function DiscountCornerBadge({ rule }: { rule: DiscountLabelData | null | undefined }) {
  if (!rule || rule.labelStyle === "INLINE") return null;

  const { labelStyle, labelBgColor, labelTextColor, name } = rule;
  const iconSize = rule.labelIconSize ?? DEFAULT_ICON_SIZE;
  const fontSize = rule.labelFontSize ?? DEFAULT_FONT_SIZE;
  const ratio = iconSize / DEFAULT_ICON_SIZE;

  if (labelStyle === "CIRCLE") {
    return (
      <div
        className="absolute left-3 top-3 z-10 flex items-center justify-center rounded-full text-center font-bold leading-tight shadow-lg"
        style={{
          backgroundColor: labelBgColor,
          color: labelTextColor,
          width: iconSize,
          height: iconSize,
          fontSize,
        }}
      >
        {name}
      </div>
    );
  }

  if (labelStyle === "RIBBON") {
    // Dimensões desenhadas para uma caixa de 96px (h-24 w-24); escaladas pela razão do iconSize.
    const wrapperSize = 96 * ratio;
    const stripWidth = 150 * ratio;
    const stripLeft = -38 * ratio;
    const stripTop = 18 * ratio;
    return (
      <div
        className="pointer-events-none absolute left-0 top-0 z-10 overflow-hidden"
        style={{ width: wrapperSize, height: wrapperSize }}
      >
        <div
          className="absolute -rotate-45 py-1 text-center font-bold shadow-md"
          style={{
            backgroundColor: labelBgColor,
            color: labelTextColor,
            width: stripWidth,
            left: stripLeft,
            top: stripTop,
            fontSize,
          }}
        >
          {name}
        </div>
      </div>
    );
  }

  if (labelStyle === "STAR") {
    return (
      <div
        className="absolute left-3 top-3 z-10 flex items-center justify-center"
        style={{ width: iconSize, height: iconSize }}
      >
        <span className="absolute inset-0 rounded-md" style={{ backgroundColor: labelBgColor }} />
        <span
          className="absolute inset-0 rotate-45 rounded-md"
          style={{ backgroundColor: labelBgColor }}
        />
        <span
          className="relative z-10 text-center font-bold leading-tight"
          style={{ color: labelTextColor, fontSize }}
        >
          {name}
        </span>
      </div>
    );
  }

  // PILL
  const padX = 12 * ratio;
  const padY = 4 * ratio;
  return (
    <div
      className="absolute left-3 top-3 z-10 max-w-[70%] rounded-full text-center font-bold shadow-md"
      style={{
        backgroundColor: labelBgColor,
        color: labelTextColor,
        paddingLeft: padX,
        paddingRight: padX,
        paddingTop: padY,
        paddingBottom: padY,
        fontSize,
      }}
    >
      {name}
    </div>
  );
}
