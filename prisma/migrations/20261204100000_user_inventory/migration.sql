ALTER TABLE "User" ADD COLUMN "activeCoinId" TEXT NOT NULL DEFAULT 'coin-common';
ALTER TABLE "User" ADD COLUMN "activeVfxId" TEXT;

CREATE TABLE "UserInventoryItem" (
    "userId" INTEGER NOT NULL,
    "itemId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "acquiredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("userId", "itemId"),
    CONSTRAINT "UserInventoryItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
