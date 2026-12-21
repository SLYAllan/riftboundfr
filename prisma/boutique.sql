-- CreateEnum
CREATE TYPE "ShopListingType" AS ENUM ('SEALED', 'SINGLE');

-- CreateEnum
CREATE TYPE "ShopLanguage" AS ENUM ('FR', 'EN', 'CN');

-- CreateEnum
CREATE TYPE "ShopCondition" AS ENUM ('MT', 'NM', 'EX', 'GD', 'LP', 'PL');

-- CreateEnum
CREATE TYPE "ShopVariant" AS ENUM ('NORMAL', 'FOIL', 'ALT_ART', 'OVERNUMBERED', 'SIGNED');

-- CreateEnum
CREATE TYPE "ShopChannel" AS ENUM ('DIRECT', 'CARDNEXUS', 'CARDMARKET');

-- CreateEnum
CREATE TYPE "ShopListingStatus" AS ENUM ('DRAFT', 'AVAILABLE', 'SOLD_OUT', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "OrderType" AS ENUM ('STANDARD', 'PREORDER');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PAID', 'PREORDER_PAID', 'READY_TO_SHIP', 'SHIPPED', 'CANCELLED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "ApiTokenScope" AS ENUM ('EXTENSION', 'SCAN');

-- CreateEnum
CREATE TYPE "ScanBatchStatus" AS ENUM ('OPEN', 'VALIDATED');

-- CreateTable
CREATE TABLE "ShopListing" (
    "id" TEXT NOT NULL,
    "type" "ShopListingType" NOT NULL,
    "cardId" TEXT,
    "title" TEXT NOT NULL,
    "setCode" TEXT,
    "language" "ShopLanguage" NOT NULL DEFAULT 'FR',
    "condition" "ShopCondition",
    "variant" "ShopVariant" NOT NULL DEFAULT 'NORMAL',
    "price" INTEGER,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "reservedQuantity" INTEGER NOT NULL DEFAULT 0,
    "images" TEXT[],
    "realPhotos" TEXT[],
    "maxPerOrder" INTEGER,
    "description" TEXT,
    "channel" "ShopChannel" NOT NULL DEFAULT 'DIRECT',
    "cardnexusUrl" TEXT,
    "cardmarketUrl" TEXT,
    "cardmarketProductId" INTEGER,
    "cardmarketArticleId" TEXT,
    "cardmarketListedAt" TIMESTAMP(3),
    "ean" TEXT,
    "isPreorder" BOOLEAN NOT NULL DEFAULT false,
    "releaseDate" TIMESTAMP(3),
    "preorderLimit" INTEGER,
    "batchId" TEXT,
    "status" "ShopListingStatus" NOT NULL DEFAULT 'DRAFT',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShopListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "type" "OrderType" NOT NULL DEFAULT 'STANDARD',
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "invoiceNumber" TEXT,
    "email" TEXT NOT NULL DEFAULT '',
    "name" TEXT NOT NULL DEFAULT '',
    "shippingAddress" JSONB,
    "shippingMethod" TEXT NOT NULL DEFAULT '',
    "shippingCost" INTEGER NOT NULL DEFAULT 0,
    "subtotal" INTEGER NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,
    "refundedAmount" INTEGER NOT NULL DEFAULT 0,
    "stripeSessionId" TEXT,
    "stripePaymentIntentId" TEXT,
    "trackingNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paidAt" TIMESTAMP(3),
    "shippedAt" TIMESTAMP(3),

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "titleSnapshot" TEXT NOT NULL,
    "unitPrice" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShopSettings" (
    "id" TEXT NOT NULL DEFAULT 'boutique',
    "directSalesEnabled" BOOLEAN NOT NULL DEFAULT false,
    "preordersEnabled" BOOLEAN NOT NULL DEFAULT false,
    "showCardmarketItems" BOOLEAN NOT NULL DEFAULT true,
    "shippingRates" JSONB NOT NULL DEFAULT '[]',
    "allowedCountries" TEXT[] DEFAULT ARRAY['FR']::TEXT[],
    "invoiceCounter" INTEGER NOT NULL DEFAULT 0,
    "freeShippingThreshold" INTEGER,
    "realPhotosThreshold" INTEGER NOT NULL DEFAULT 5000,
    "shippingDelay" TEXT,

    CONSTRAINT "ShopSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StockAlert" (
    "id" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notifiedAt" TIMESTAMP(3),

    CONSTRAINT "StockAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiToken" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "scope" "ApiTokenScope" NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "lastUsedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScanBatch" (
    "id" TEXT NOT NULL,
    "defaults" JSONB NOT NULL DEFAULT '{}',
    "status" "ScanBatchStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScanBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExternalSale" (
    "id" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "processedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExternalSale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StripeEvent" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "processedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StripeEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShopImage" (
    "id" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShopImage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ShopListing_type_status_idx" ON "ShopListing"("type", "status");

-- CreateIndex
CREATE INDEX "ShopListing_channel_idx" ON "ShopListing"("channel");

-- CreateIndex
CREATE INDEX "ShopListing_cardId_idx" ON "ShopListing"("cardId");

-- CreateIndex
CREATE INDEX "ShopListing_cardmarketProductId_idx" ON "ShopListing"("cardmarketProductId");

-- CreateIndex
CREATE INDEX "ShopListing_ean_idx" ON "ShopListing"("ean");

-- CreateIndex
CREATE UNIQUE INDEX "Order_invoiceNumber_key" ON "Order"("invoiceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Order_stripeSessionId_key" ON "Order"("stripeSessionId");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX "OrderItem_listingId_idx" ON "OrderItem"("listingId");

-- CreateIndex
CREATE UNIQUE INDEX "StockAlert_listingId_email_key" ON "StockAlert"("listingId", "email");

-- CreateIndex
CREATE UNIQUE INDEX "ApiToken_tokenHash_key" ON "ApiToken"("tokenHash");

-- AddForeignKey
ALTER TABLE "ShopListing" ADD CONSTRAINT "ShopListing_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "Card"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopListing" ADD CONSTRAINT "ShopListing_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "ScanBatch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "ShopListing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockAlert" ADD CONSTRAINT "StockAlert_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "ShopListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExternalSale" ADD CONSTRAINT "ExternalSale_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "ShopListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Prix automatique depuis CardNexus (3 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "ShopListing" ADD COLUMN IF NOT EXISTS "autoPrice" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "ShopListing" ADD COLUMN IF NOT EXISTS "pricePending" INTEGER;

-- Declarations de retractation en ligne (3 decembre 2026) : ajout seul, rejouable.
CREATE TABLE IF NOT EXISTS "Withdrawal" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ackSentAt" TIMESTAMP(3),

    CONSTRAINT "Withdrawal_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Withdrawal_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "Withdrawal_orderId_idx" ON "Withdrawal"("orderId");

-- Boutique fermee au public tant qu'Allan ne l'ouvre pas (5 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "ShopSettings" ADD COLUMN IF NOT EXISTS "shopOpen" BOOLEAN NOT NULL DEFAULT false;

-- Livraison selon le poids (5 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "ShopListing" ADD COLUMN IF NOT EXISTS "weightGrams" INTEGER;
ALTER TABLE "ShopSettings" ADD COLUMN IF NOT EXISTS "singleWeightGrams" INTEGER;

-- Decks montes (5 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "ShopListing" ADD COLUMN IF NOT EXISTS "deckSlug" TEXT;
CREATE INDEX IF NOT EXISTS "ShopListing_deckSlug_idx" ON "ShopListing"("deckSlug");

-- Point relais choisi par l'acheteur (5 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "relayPoint" JSONB;

-- Codes de reduction et fidelite (6 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "discountAmount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "discountCode" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "loyaltyCode" TEXT;
ALTER TABLE "ShopSettings" ADD COLUMN IF NOT EXISTS "loyaltyTiers" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "ShopSettings" ADD COLUMN IF NOT EXISTS "loyaltyMinOrder" INTEGER;
ALTER TABLE "ShopSettings" ADD COLUMN IF NOT EXISTS "loyaltyDays" INTEGER NOT NULL DEFAULT 90;

-- Offre de precommande, cadeau de commande, produits complementaires (6 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "ShopSettings" ADD COLUMN IF NOT EXISTS "preorderOffer" JSONB;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "gift" TEXT;
ALTER TABLE "ShopListing" ADD COLUMN IF NOT EXISTS "complementIds" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Banniere de la vitrine (7 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "ShopSettings" ADD COLUMN IF NOT EXISTS "banner" JSONB;

-- Rayon Accessoires (7 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "ShopListing" ADD COLUMN IF NOT EXISTS "accessory" BOOLEAN NOT NULL DEFAULT false;

-- Paniers des visiteurs, pour l'onglet Paniers (8 decembre 2026) : ajout seul, rejouable.
CREATE TABLE IF NOT EXISTS "ShopCart" (
    "id" TEXT NOT NULL,
    "lines" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShopCart_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "ShopCart_updatedAt_idx" ON "ShopCart"("updatedAt");

-- Telephone de l'acheteur, obligatoire au paiement (12 decembre 2026) : ajout seul, rejouable.
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "phone" TEXT NOT NULL DEFAULT '';

-- Mesure des ventes (20 decembre 2026) : source d'une commande et recherches sans resultat. Ajout seul, rejouable.
CREATE TABLE IF NOT EXISTS "OrderSource" (
    "orderId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "medium" TEXT,
    "campaign" TEXT,
    "landing" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderSource_pkey" PRIMARY KEY ("orderId"),
    CONSTRAINT "OrderSource_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "OrderSource_source_idx" ON "OrderSource"("source");
CREATE TABLE IF NOT EXISTS "ShopSearchMiss" (
    "query" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "firstAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShopSearchMiss_pkey" PRIMARY KEY ("query")
);
CREATE INDEX IF NOT EXISTS "ShopSearchMiss_lastAt_idx" ON "ShopSearchMiss"("lastAt");
