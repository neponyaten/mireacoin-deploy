-- CreateTable
CREATE TABLE "PulseGroupRoster" (
    "group" TEXT NOT NULL PRIMARY KEY,
    "members" JSONB NOT NULL,
    "observedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_PulsePoints" (
    "userId" INTEGER NOT NULL,
    "externalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "points" REAL NOT NULL,
    "creditedCoins" INTEGER NOT NULL,

    PRIMARY KEY ("userId", "externalId"),
    CONSTRAINT "PulsePoints_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_PulsePoints" ("creditedCoins", "externalId", "points", "title", "userId") SELECT "creditedCoins", "externalId", "points", "title", "userId" FROM "PulsePoints";
DROP TABLE "PulsePoints";
ALTER TABLE "new_PulsePoints" RENAME TO "PulsePoints";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

