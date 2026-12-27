-- AlterTable
ALTER TABLE "TeamMessage" ADD COLUMN "replyToId" TEXT;

-- AlterTable
ALTER TABLE "TeamMember" ADD COLUMN "chatTypingIn" TEXT;
ALTER TABLE "TeamMember" ADD COLUMN "chatTypingAt" DATETIME;
