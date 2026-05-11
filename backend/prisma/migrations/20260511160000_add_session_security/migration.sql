-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "data" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SessionSecretKey" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "secret" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activatedAt" DATETIME NOT NULL,
    "retireAfter" DATETIME
);

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE INDEX "SessionSecretKey_status_idx" ON "SessionSecretKey"("status");

-- CreateIndex
CREATE INDEX "SessionSecretKey_retireAfter_idx" ON "SessionSecretKey"("retireAfter");

-- CreateIndex
CREATE UNIQUE INDEX "SessionSecretKey_one_active_key" ON "SessionSecretKey"("status") WHERE "status" = 'ACTIVE';
