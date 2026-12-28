-- Team permissions: what each role may do (Team.rolePerms, JSON) and changes for one member (TeamMember.perms, JSON).
-- An invitation can carry the work areas the new member starts with.
ALTER TABLE "Team" ADD COLUMN "rolePerms" TEXT;
ALTER TABLE "TeamMember" ADD COLUMN "perms" TEXT;
ALTER TABLE "Invitation" ADD COLUMN "areas" TEXT;
