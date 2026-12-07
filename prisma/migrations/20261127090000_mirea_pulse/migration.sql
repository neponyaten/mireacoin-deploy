-- CreateTable
CREATE TABLE "MireaAccount" (
    "userId" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "issuer" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "studentId" TEXT,
    "lastSyncedAt" DATETIME,
    CONSTRAINT "MireaAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AppSession" (
    "tokenHash" TEXT NOT NULL PRIMARY KEY,
    "userId" INTEGER NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    CONSTRAINT "AppSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MireaLoginAttempt" (
    "state" TEXT NOT NULL PRIMARY KEY,
    "browserHash" TEXT NOT NULL,
    "verifier" TEXT NOT NULL,
    "nonce" TEXT NOT NULL,
    "returnTo" TEXT NOT NULL,
    "linkUserId" INTEGER,
    "previousSessionHash" TEXT,
    "expiresAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PulseAttendance" (
    "userId" INTEGER NOT NULL,
    "externalId" TEXT NOT NULL,
    "lessonDate" DATETIME NOT NULL,
    "subject" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "creditedCoins" INTEGER NOT NULL,

    PRIMARY KEY ("userId", "externalId"),
    CONSTRAINT "PulseAttendance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PulsePoints" (
    "userId" INTEGER NOT NULL,
    "externalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "creditedCoins" INTEGER NOT NULL,

    PRIMARY KEY ("userId", "externalId"),
    CONSTRAINT "PulsePoints_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PulseCoinEntry" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "source" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PulseCoinEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "fullName" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'Студент',
    "userType" TEXT NOT NULL DEFAULT 'user',
    "passwordHash" TEXT,
    "coins" INTEGER NOT NULL DEFAULT 0,
    "isBlocked" BOOLEAN NOT NULL DEFAULT false,
    "blockedAt" DATETIME,
    "blockedReason" TEXT,
    "lastSeenAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("blockedAt", "blockedReason", "coins", "createdAt", "displayName", "email", "firstName", "fullName", "group", "id", "isBlocked", "lastName", "lastSeenAt", "passwordHash", "role", "updatedAt", "userType") SELECT "blockedAt", "blockedReason", "coins", "createdAt", "displayName", "email", "firstName", "fullName", "group", "id", "isBlocked", "lastName", "lastSeenAt", "passwordHash", "role", "updatedAt", "userType" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "MireaAccount_issuer_subject_key" ON "MireaAccount"("issuer", "subject");

-- CreateIndex
CREATE INDEX "AppSession_expiresAt_idx" ON "AppSession"("expiresAt");

-- CreateIndex
CREATE INDEX "AppSession_userId_idx" ON "AppSession"("userId");

-- CreateIndex
CREATE INDEX "MireaLoginAttempt_expiresAt_idx" ON "MireaLoginAttempt"("expiresAt");

-- CreateIndex
CREATE INDEX "PulseAttendance_userId_lessonDate_idx" ON "PulseAttendance"("userId", "lessonDate");

-- CreateIndex
CREATE INDEX "PulseCoinEntry_userId_createdAt_idx" ON "PulseCoinEntry"("userId", "createdAt");

