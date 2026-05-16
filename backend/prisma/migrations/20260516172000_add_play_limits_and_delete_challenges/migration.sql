-- Records daily challenge creations separately from the Challenge row itself.
-- This lets a deleted riddle keep consuming the author's daily creation quota.
CREATE TABLE "ChallengeCreationQuota" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "dayKey" TEXT NOT NULL,
    "slot" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChallengeCreationQuota_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "ChallengeCreationQuota_userId_dayKey_slot_key" ON "ChallengeCreationQuota"("userId", "dayKey", "slot");
CREATE INDEX "ChallengeCreationQuota_userId_dayKey_idx" ON "ChallengeCreationQuota"("userId", "dayKey");
CREATE INDEX "ChallengeCreationQuota_createdAt_idx" ON "ChallengeCreationQuota"("createdAt");
