import { cache } from "react";
import { prisma } from "@/lib/prisma";

export const getSiteConfig = cache(async () => {
  return prisma.siteConfig.findUnique({ where: { id: 1 } });
});
