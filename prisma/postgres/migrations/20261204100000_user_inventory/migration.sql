ALTER TABLE "public"."User" ADD COLUMN "activeCoinId" TEXT NOT NULL DEFAULT 'coin-common', ADD COLUMN "activeVfxId" TEXT;

CREATE TABLE "public"."UserInventoryItem" (
    "userId" INTEGER NOT NULL,
    "itemId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "acquiredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserInventoryItem_pkey" PRIMARY KEY ("userId", "itemId"),
    CONSTRAINT "UserInventoryItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
