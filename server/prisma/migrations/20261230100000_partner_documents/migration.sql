-- Partner documents: agreement templates an admin keeps, and the documents sent to a partner to sign on the web.
CREATE TABLE "PartnerTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE TABLE "PartnerDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "partnerId" TEXT NOT NULL,
    "templateId" TEXT,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'sent',
    "signedAt" DATETIME,
    "signerName" TEXT,
    "signerUserId" TEXT,
    "signerEmail" TEXT,
    "signerIp" TEXT,
    "signerAgent" TEXT,
    "bodyHash" TEXT,
    "voidedAt" DATETIME,
    "createdById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PartnerDocument_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "Partner" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "PartnerDocument_partnerId_createdAt_idx" ON "PartnerDocument"("partnerId", "createdAt");
