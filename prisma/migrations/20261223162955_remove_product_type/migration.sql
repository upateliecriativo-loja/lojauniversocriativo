/*
  Warnings:

  - You are about to drop the column `type` on the `Product` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "categoryId" TEXT,
    "basePriceCents" INTEGER NOT NULL,
    "isPersonalizable" BOOLEAN NOT NULL DEFAULT true,
    "allowsReadyModel" BOOLEAN NOT NULL DEFAULT true,
    "maxUploadImages" INTEGER NOT NULL DEFAULT 1,
    "weightGrams" INTEGER NOT NULL,
    "widthCm" REAL NOT NULL,
    "heightCm" REAL NOT NULL,
    "depthCm" REAL NOT NULL,
    "packagingType" TEXT NOT NULL DEFAULT 'ENVELOPE',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "discountRuleId" TEXT,
    CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Product_discountRuleId_fkey" FOREIGN KEY ("discountRuleId") REFERENCES "DiscountRule" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("active", "allowsReadyModel", "basePriceCents", "categoryId", "createdAt", "depthCm", "description", "discountRuleId", "featured", "heightCm", "id", "isPersonalizable", "maxUploadImages", "name", "order", "packagingType", "slug", "updatedAt", "weightGrams", "widthCm") SELECT "active", "allowsReadyModel", "basePriceCents", "categoryId", "createdAt", "depthCm", "description", "discountRuleId", "featured", "heightCm", "id", "isPersonalizable", "maxUploadImages", "name", "order", "packagingType", "slug", "updatedAt", "weightGrams", "widthCm" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
