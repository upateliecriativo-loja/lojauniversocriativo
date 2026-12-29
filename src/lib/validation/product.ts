import { z } from "zod";

export const productImageSchema = z.object({
  url: z.string().min(1),
  alt: z.string().nullable().optional(),
  isReadyModel: z.boolean().default(false),
});

export const productVariantSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  sku: z.string().min(1),
  priceCents: z.coerce.number().int().min(0),
  unitsCount: z.coerce.number().int().min(1).max(50).default(1),
});

export const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
  categoryId: z.string().optional().nullable(),
  discountRuleId: z.string().optional().nullable(),
  basePriceCents: z.coerce.number().int().min(0),
  isPersonalizable: z.boolean().default(true),
  allowsReadyModel: z.boolean().default(true),
  maxUploadImages: z.coerce.number().int().min(1).max(30),
  weightGrams: z.coerce.number().int().min(1),
  widthCm: z.coerce.number().min(0.1),
  heightCm: z.coerce.number().min(0.1),
  depthCm: z.coerce.number().min(0.1),
  packagingType: z.enum(["ENVELOPE", "CAIXA_PEQUENA", "CAIXA_MEDIA", "TUBO"]),
  active: z.boolean().default(true),
  featured: z.boolean().default(false),
  images: z.array(productImageSchema).default([]),
  variants: z.array(productVariantSchema).default([]),
});

export type ProductInput = z.infer<typeof productSchema>;
