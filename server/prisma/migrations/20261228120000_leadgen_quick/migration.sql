-- The unsaved search behind "Find leads" on the Lead generator page.
ALTER TABLE "LeadGenerator" ADD COLUMN "quick" BOOLEAN NOT NULL DEFAULT false;
