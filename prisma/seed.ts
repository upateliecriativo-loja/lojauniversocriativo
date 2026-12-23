import { PrismaClient, PackagingType, DiscountType } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

function placeholder(text: string, bg = "5B0E18", fg = "F3DAC9") {
  return `https://placehold.co/700x700/${bg}/${fg}?text=${encodeURIComponent(text)}`;
}

async function main() {
  // --- Configuração geral da página -----------------------------------
  await prisma.siteConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      heroTitle: "Transforme fotos em memórias para colecionar e presentear",
      heroSubtitle:
        "Polaroides, tiras de fotos, imãs e marcadores personalizados com a sua imagem",
      primaryColor: "#5B0E18",
      accentColor: "#C7963B",
      sandColor: "#E8DCC2",
    },
  });

  // --- Categorias --------------------------------------------------------
  const catFotos = await prisma.category.upsert({
    where: { slug: "fotos-para-colecionar" },
    update: {},
    create: { name: "Fotos para Colecionar", slug: "fotos-para-colecionar", order: 1 },
  });

  const catMarcadores = await prisma.category.upsert({
    where: { slug: "marcadores-de-pagina" },
    update: {},
    create: { name: "Marcadores de Página", slug: "marcadores-de-pagina", order: 2 },
  });

  const catPosters = await prisma.category.upsert({
    where: { slug: "mini-posters" },
    update: {},
    create: { name: "Mini Posters", slug: "mini-posters", order: 3 },
  });

  // --- Produtos ------------------------------------------------------------
  const productsData = [
    {
      slug: "foto-polaroide",
      name: "Foto Polaroide Personalizada",
      categoryId: catFotos.id,
      description:
        "Sua foto impressa no clássico formato polaroide, com moldura branca e acabamento fosco.",
      basePriceCents: 1490,
      weightGrams: 15,
      widthCm: 8.8,
      heightCm: 10.7,
      depthCm: 0.1,
      packagingType: PackagingType.ENVELOPE,
      variants: [
        { name: "Unidade", sku: "POL-1", priceModifierCents: 0 },
        { name: "Kit com 5 unidades", sku: "POL-5", priceModifierCents: 5000 },
        { name: "Kit com 10 unidades", sku: "POL-10", priceModifierCents: 9500 },
      ],
    },
    {
      slug: "foto-instax",
      name: "Foto Modelo Instax",
      categoryId: catFotos.id,
      description: "Impressão no formato Instax Mini, compacta e colorida.",
      basePriceCents: 1290,
      weightGrams: 10,
      widthCm: 6.2,
      heightCm: 9.9,
      depthCm: 0.1,
      packagingType: PackagingType.ENVELOPE,
      variants: [
        { name: "Unidade", sku: "INX-1", priceModifierCents: 0 },
        { name: "Kit com 5 unidades", sku: "INX-5", priceModifierCents: 4500 },
        { name: "Kit com 10 unidades", sku: "INX-10", priceModifierCents: 8500 },
      ],
    },
    {
      slug: "foto-ima",
      name: "Foto Ímã",
      categoryId: catFotos.id,
      description: "Sua foto em formato de ímã para geladeira ou quadro magnético.",
      basePriceCents: 1690,
      weightGrams: 20,
      widthCm: 7,
      heightCm: 7,
      depthCm: 0.3,
      packagingType: PackagingType.ENVELOPE,
      variants: [
        { name: "Unidade", sku: "IMA-1", priceModifierCents: 0 },
        { name: "Kit com 3 unidades", sku: "IMA-3", priceModifierCents: 3500 },
      ],
    },
    {
      slug: "marcador-tradicional",
      name: "Marcador de Página Tradicional",
      categoryId: catMarcadores.id,
      description: "Marcador de página em papel couché plastificado com sua foto.",
      basePriceCents: 1090,
      weightGrams: 8,
      widthCm: 5,
      heightCm: 15,
      depthCm: 0.1,
      packagingType: PackagingType.ENVELOPE,
      variants: [
        { name: "Unidade", sku: "MKT-1", priceModifierCents: 0 },
        { name: "Kit com 3 unidades", sku: "MKT-3", priceModifierCents: 2500 },
      ],
    },
    {
      slug: "marcador-magnetico",
      name: "Marcador de Página Magnético",
      categoryId: catMarcadores.id,
      description: "Marcador de página com fecho magnético e sua foto personalizada.",
      basePriceCents: 1590,
      weightGrams: 14,
      widthCm: 5,
      heightCm: 15,
      depthCm: 0.3,
      packagingType: PackagingType.ENVELOPE,
      variants: [
        { name: "Unidade", sku: "MKM-1", priceModifierCents: 0 },
        { name: "Kit com 3 unidades", sku: "MKM-3", priceModifierCents: 3900 },
      ],
    },
    {
      slug: "tira-de-fotos",
      name: "Tira de Fotos",
      categoryId: catFotos.id,
      description: "Tira de fotos estilo fotomatic, com até 4 fotos em sequência.",
      basePriceCents: 1390,
      weightGrams: 12,
      widthCm: 5,
      heightCm: 15,
      depthCm: 0.1,
      packagingType: PackagingType.ENVELOPE,
      maxUploadImages: 4,
      variants: [
        { name: "Unidade", sku: "TIR-1", priceModifierCents: 0 },
        { name: "Kit com 3 unidades", sku: "TIR-3", priceModifierCents: 3000 },
      ],
    },
    {
      slug: "mini-poster",
      name: "Mini Poster",
      categoryId: catPosters.id,
      description: "Mini poster fotográfico em papel fosco de alta gramatura.",
      basePriceCents: 3490,
      weightGrams: 60,
      widthCm: 21,
      heightCm: 29.7,
      depthCm: 0.2,
      packagingType: PackagingType.TUBO,
      variants: [
        { name: "A5 (14,8 x 21 cm)", sku: "PST-A5", priceModifierCents: -1000 },
        { name: "A4 (21 x 29,7 cm)", sku: "PST-A4", priceModifierCents: 0 },
      ],
    },
  ];

  for (const [index, p] of productsData.entries()) {
    const { variants, ...productFields } = p;
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...productFields,
        featured: index < 3,
        order: index,
      },
    });

    for (const v of variants) {
      await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {},
        create: { ...v, productId: product.id },
      });
    }

    const existingImages = await prisma.productImage.count({ where: { productId: product.id } });
    if (existingImages === 0) {
      await prisma.productImage.createMany({
        data: [
          { productId: product.id, url: placeholder(p.name), order: 0, isReadyModel: false },
          {
            productId: product.id,
            url: placeholder(`${p.name} - Modelo A`, "C7963B", "1C0407"),
            order: 1,
            isReadyModel: true,
          },
          {
            productId: product.id,
            url: placeholder(`${p.name} - Modelo B`, "E8DCC2", "5B0E18"),
            order: 2,
            isReadyModel: true,
          },
        ],
      });
    }
  }

  // --- Regra de desconto + Kit -----------------------------------------------
  const discountRule = await prisma.discountRule.upsert({
    where: { id: "seed-discount-combo" },
    update: {},
    create: {
      id: "seed-discount-combo",
      name: "Combo Memórias (-15%)",
      description: "15% de desconto ao levar o kit completo",
      type: DiscountType.PERCENTAGE,
      value: 15,
      minQuantity: 2,
    },
  });

  const polaroide = await prisma.product.findUniqueOrThrow({ where: { slug: "foto-polaroide" } });
  const tira = await prisma.product.findUniqueOrThrow({ where: { slug: "tira-de-fotos" } });
  const marcador = await prisma.product.findUniqueOrThrow({ where: { slug: "marcador-magnetico" } });

  const kit = await prisma.kit.upsert({
    where: { slug: "kit-combo-memorias" },
    update: {},
    create: {
      slug: "kit-combo-memorias",
      name: "Kit Combo Memórias",
      description: "5 polaroides + 1 tira de fotos + 1 marcador magnético, com 15% de desconto",
      featured: true,
      discountRuleId: discountRule.id,
      items: {
        create: [
          { productId: polaroide.id, quantity: 5 },
          { productId: tira.id, quantity: 1 },
          { productId: marcador.id, quantity: 1 },
        ],
      },
    },
  });

  console.log("Seed concluído:", { kit: kit.name });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
