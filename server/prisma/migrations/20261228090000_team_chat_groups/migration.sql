-- AlterTable
ALTER TABLE "TeamMember" ADD COLUMN "chatSeenAt" DATETIME;

-- CreateTable
CREATE TABLE "TeamChatGroup" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "teamId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TeamChatGroup_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TeamChatGroupMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "groupId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "TeamChatGroupMember_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "TeamChatGroup" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TeamChatGroupMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "TeamChatGroup_teamId_idx" ON "TeamChatGroup"("teamId");

-- CreateIndex
CREATE INDEX "TeamChatGroupMember_userId_idx" ON "TeamChatGroupMember"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TeamChatGroupMember_groupId_userId_key" ON "TeamChatGroupMember"("groupId", "userId");

-- CreateTable
CREATE TABLE "TeamMessageHide" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "messageId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "TeamMessageHide_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "TeamMessage" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "TeamMessageHide_userId_idx" ON "TeamMessageHide"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TeamMessageHide_messageId_userId_key" ON "TeamMessageHide"("messageId", "userId");
