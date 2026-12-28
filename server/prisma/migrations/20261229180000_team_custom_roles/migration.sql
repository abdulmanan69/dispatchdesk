-- Custom team roles: the owner's own role names (Team.customRoles, JSON list), the one a member or an invitation has.
ALTER TABLE "Team" ADD COLUMN "customRoles" TEXT;
ALTER TABLE "TeamMember" ADD COLUMN "customRole" TEXT;
ALTER TABLE "Invitation" ADD COLUMN "customRole" TEXT;
