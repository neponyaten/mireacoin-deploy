-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "public"."User" (
    "id" SERIAL NOT NULL,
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
    "blockedAt" TIMESTAMP(3),
    "blockedReason" TEXT,
    "lastSeenAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."MireaAccount" (
    "userId" INTEGER NOT NULL,
    "issuer" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "studentId" TEXT,
    "lastSyncedAt" TIMESTAMP(3),

    CONSTRAINT "MireaAccount_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "public"."AppSession" (
    "tokenHash" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppSession_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateTable
CREATE TABLE "public"."MireaLoginAttempt" (
    "state" TEXT NOT NULL,
    "browserHash" TEXT NOT NULL,
    "verifier" TEXT NOT NULL,
    "nonce" TEXT NOT NULL,
    "returnTo" TEXT NOT NULL,
    "linkUserId" INTEGER,
    "previousSessionHash" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MireaLoginAttempt_pkey" PRIMARY KEY ("state")
);

-- CreateTable
CREATE TABLE "public"."PulseAttendance" (
    "userId" INTEGER NOT NULL,
    "externalId" TEXT NOT NULL,
    "lessonDate" TIMESTAMP(3) NOT NULL,
    "subject" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "creditedCoins" INTEGER NOT NULL,

    CONSTRAINT "PulseAttendance_pkey" PRIMARY KEY ("userId","externalId")
);

-- CreateTable
CREATE TABLE "public"."PulsePoints" (
    "userId" INTEGER NOT NULL,
    "externalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "points" DOUBLE PRECISION NOT NULL,
    "creditedCoins" INTEGER NOT NULL,

    CONSTRAINT "PulsePoints_pkey" PRIMARY KEY ("userId","externalId")
);

-- CreateTable
CREATE TABLE "public"."PulseGroupRoster" (
    "group" TEXT NOT NULL,
    "members" JSONB NOT NULL,
    "observedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PulseGroupRoster_pkey" PRIMARY KEY ("group")
);

-- CreateTable
CREATE TABLE "public"."PulseCoinEntry" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "source" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PulseCoinEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PublicProfileSettings" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "bio" TEXT NOT NULL DEFAULT '',
    "showInventory" BOOLEAN NOT NULL DEFAULT true,
    "showGroup" BOOLEAN NOT NULL DEFAULT true,
    "showTelegram" BOOLEAN NOT NULL DEFAULT false,
    "showVk" BOOLEAN NOT NULL DEFAULT false,
    "showMax" BOOLEAN NOT NULL DEFAULT false,
    "telegramUrl" TEXT NOT NULL DEFAULT '',
    "vkUrl" TEXT NOT NULL DEFAULT '',
    "maxUrl" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PublicProfileSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ProfileView" (
    "id" SERIAL NOT NULL,
    "profileOwnerId" INTEGER NOT NULL,
    "viewerUserId" INTEGER NOT NULL,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProfileView_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserStatus" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ContentReport" (
    "id" SERIAL NOT NULL,
    "reporterUserId" INTEGER NOT NULL,
    "targetUserId" INTEGER,
    "targetStatusId" INTEGER,
    "targetType" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "reviewedByUserId" INTEGER,
    "reviewedAt" TIMESTAMP(3),
    "reviewComment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContentReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Notification" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Achievement" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "reward" INTEGER NOT NULL DEFAULT 0,
    "rarity" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserAchievement" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "achievementId" INTEGER NOT NULL,
    "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserAchievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."BetaApplication" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "academicGroup" TEXT NOT NULL,
    "requestedRole" TEXT NOT NULL,
    "whyJoin" TEXT NOT NULL,
    "telegramUrl" TEXT,
    "vkUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "adminComment" TEXT,
    "decidedAt" TIMESTAMP(3),
    "decidedByUserId" INTEGER,
    "inviteToken" TEXT,
    "inviteSentAt" TIMESTAMP(3),
    "userId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BetaApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AdminAuditLog" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "actorRole" TEXT,
    "action" TEXT NOT NULL,
    "targetId" INTEGER,
    "targetUserId" INTEGER,
    "targetType" TEXT,
    "summary" TEXT,
    "details" TEXT,
    "changes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."EmailLog" (
    "id" SERIAL NOT NULL,
    "to" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'sent',
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."VfxCatalogItem" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "rarity" TEXT NOT NULL,
    "price" INTEGER NOT NULL DEFAULT 0,
    "targetSlot" TEXT NOT NULL,
    "preview" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VfxCatalogItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserVfxGrant" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "vfxItemId" INTEGER NOT NULL,
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserVfxGrant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."SystemNotificationBatch" (
    "id" SERIAL NOT NULL,
    "sentByUserId" INTEGER NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetValue" TEXT,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "recipientsCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SystemNotificationBatch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "MireaAccount_issuer_subject_key" ON "public"."MireaAccount"("issuer", "subject");

-- CreateIndex
CREATE INDEX "AppSession_expiresAt_idx" ON "public"."AppSession"("expiresAt");

-- CreateIndex
CREATE INDEX "AppSession_userId_idx" ON "public"."AppSession"("userId");

-- CreateIndex
CREATE INDEX "MireaLoginAttempt_expiresAt_idx" ON "public"."MireaLoginAttempt"("expiresAt");

-- CreateIndex
CREATE INDEX "PulseAttendance_userId_lessonDate_idx" ON "public"."PulseAttendance"("userId", "lessonDate");

-- CreateIndex
CREATE INDEX "PulseCoinEntry_userId_createdAt_idx" ON "public"."PulseCoinEntry"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PublicProfileSettings_userId_key" ON "public"."PublicProfileSettings"("userId");

-- CreateIndex
CREATE INDEX "ProfileView_profileOwnerId_viewerUserId_viewedAt_idx" ON "public"."ProfileView"("profileOwnerId", "viewerUserId", "viewedAt");

-- CreateIndex
CREATE INDEX "ProfileView_profileOwnerId_viewedAt_idx" ON "public"."ProfileView"("profileOwnerId", "viewedAt");

-- CreateIndex
CREATE INDEX "UserStatus_updatedAt_idx" ON "public"."UserStatus"("updatedAt");

-- CreateIndex
CREATE INDEX "UserStatus_userId_updatedAt_idx" ON "public"."UserStatus"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "ContentReport_targetType_targetUserId_targetStatusId_idx" ON "public"."ContentReport"("targetType", "targetUserId", "targetStatusId");

-- CreateIndex
CREATE INDEX "ContentReport_reporterUserId_createdAt_idx" ON "public"."ContentReport"("reporterUserId", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_userId_createdAt_idx" ON "public"."Notification"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_userId_isRead_idx" ON "public"."Notification"("userId", "isRead");

-- CreateIndex
CREATE INDEX "Achievement_category_rarity_idx" ON "public"."Achievement"("category", "rarity");

-- CreateIndex
CREATE INDEX "UserAchievement_userId_unlockedAt_idx" ON "public"."UserAchievement"("userId", "unlockedAt");

-- CreateIndex
CREATE UNIQUE INDEX "UserAchievement_userId_achievementId_key" ON "public"."UserAchievement"("userId", "achievementId");

-- CreateIndex
CREATE UNIQUE INDEX "BetaApplication_email_key" ON "public"."BetaApplication"("email");

-- CreateIndex
CREATE UNIQUE INDEX "BetaApplication_inviteToken_key" ON "public"."BetaApplication"("inviteToken");

-- CreateIndex
CREATE UNIQUE INDEX "BetaApplication_userId_key" ON "public"."BetaApplication"("userId");

-- CreateIndex
CREATE INDEX "BetaApplication_status_idx" ON "public"."BetaApplication"("status");

-- CreateIndex
CREATE INDEX "BetaApplication_email_idx" ON "public"."BetaApplication"("email");

-- CreateIndex
CREATE INDEX "BetaApplication_createdAt_idx" ON "public"."BetaApplication"("createdAt");

-- CreateIndex
CREATE INDEX "BetaApplication_status_createdAt_idx" ON "public"."BetaApplication"("status", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_userId_createdAt_idx" ON "public"."AdminAuditLog"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_actorRole_createdAt_idx" ON "public"."AdminAuditLog"("actorRole", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_action_createdAt_idx" ON "public"."AdminAuditLog"("action", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_targetType_targetId_idx" ON "public"."AdminAuditLog"("targetType", "targetId");

-- CreateIndex
CREATE INDEX "AdminAuditLog_targetUserId_createdAt_idx" ON "public"."AdminAuditLog"("targetUserId", "createdAt");

-- CreateIndex
CREATE INDEX "EmailLog_to_createdAt_idx" ON "public"."EmailLog"("to", "createdAt");

-- CreateIndex
CREATE INDEX "EmailLog_type_createdAt_idx" ON "public"."EmailLog"("type", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "VfxCatalogItem_code_key" ON "public"."VfxCatalogItem"("code");

-- CreateIndex
CREATE INDEX "VfxCatalogItem_isActive_rarity_idx" ON "public"."VfxCatalogItem"("isActive", "rarity");

-- CreateIndex
CREATE INDEX "UserVfxGrant_userId_grantedAt_idx" ON "public"."UserVfxGrant"("userId", "grantedAt");

-- CreateIndex
CREATE UNIQUE INDEX "UserVfxGrant_userId_vfxItemId_key" ON "public"."UserVfxGrant"("userId", "vfxItemId");

-- CreateIndex
CREATE INDEX "SystemNotificationBatch_createdAt_idx" ON "public"."SystemNotificationBatch"("createdAt");

-- CreateIndex
CREATE INDEX "SystemNotificationBatch_targetType_createdAt_idx" ON "public"."SystemNotificationBatch"("targetType", "createdAt");

-- AddForeignKey
ALTER TABLE "public"."MireaAccount" ADD CONSTRAINT "MireaAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AppSession" ADD CONSTRAINT "AppSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PulseAttendance" ADD CONSTRAINT "PulseAttendance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PulsePoints" ADD CONSTRAINT "PulsePoints_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PulseCoinEntry" ADD CONSTRAINT "PulseCoinEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PublicProfileSettings" ADD CONSTRAINT "PublicProfileSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProfileView" ADD CONSTRAINT "ProfileView_profileOwnerId_fkey" FOREIGN KEY ("profileOwnerId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProfileView" ADD CONSTRAINT "ProfileView_viewerUserId_fkey" FOREIGN KEY ("viewerUserId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserStatus" ADD CONSTRAINT "UserStatus_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ContentReport" ADD CONSTRAINT "ContentReport_reporterUserId_fkey" FOREIGN KEY ("reporterUserId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ContentReport" ADD CONSTRAINT "ContentReport_targetUserId_fkey" FOREIGN KEY ("targetUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ContentReport" ADD CONSTRAINT "ContentReport_targetStatusId_fkey" FOREIGN KEY ("targetStatusId") REFERENCES "public"."UserStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ContentReport" ADD CONSTRAINT "ContentReport_reviewedByUserId_fkey" FOREIGN KEY ("reviewedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserAchievement" ADD CONSTRAINT "UserAchievement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserAchievement" ADD CONSTRAINT "UserAchievement_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "public"."Achievement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BetaApplication" ADD CONSTRAINT "BetaApplication_decidedByUserId_fkey" FOREIGN KEY ("decidedByUserId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BetaApplication" ADD CONSTRAINT "BetaApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AdminAuditLog" ADD CONSTRAINT "AdminAuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserVfxGrant" ADD CONSTRAINT "UserVfxGrant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserVfxGrant" ADD CONSTRAINT "UserVfxGrant_vfxItemId_fkey" FOREIGN KEY ("vfxItemId") REFERENCES "public"."VfxCatalogItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SystemNotificationBatch" ADD CONSTRAINT "SystemNotificationBatch_sentByUserId_fkey" FOREIGN KEY ("sentByUserId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

