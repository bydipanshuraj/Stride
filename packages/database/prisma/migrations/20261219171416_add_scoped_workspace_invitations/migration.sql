/*
  Warnings:

  - A unique constraint covering the columns `[defaultTeamId]` on the table `Project` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "InvitationScope" AS ENUM ('WORKSPACE', 'PROJECT', 'TEAM', 'ISSUE');

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "defaultTeamId" TEXT;

-- AlterTable
ALTER TABLE "WorkspaceInvitation" ADD COLUMN     "issueId" TEXT,
ADD COLUMN     "projectId" TEXT,
ADD COLUMN     "scope" "InvitationScope" NOT NULL DEFAULT 'WORKSPACE',
ADD COLUMN     "teamId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Project_defaultTeamId_key" ON "Project"("defaultTeamId");

-- CreateIndex
CREATE INDEX "WorkspaceInvitation_projectId_idx" ON "WorkspaceInvitation"("projectId");

-- CreateIndex
CREATE INDEX "WorkspaceInvitation_teamId_idx" ON "WorkspaceInvitation"("teamId");

-- CreateIndex
CREATE INDEX "WorkspaceInvitation_issueId_idx" ON "WorkspaceInvitation"("issueId");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_defaultTeamId_fkey" FOREIGN KEY ("defaultTeamId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceInvitation" ADD CONSTRAINT "WorkspaceInvitation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceInvitation" ADD CONSTRAINT "WorkspaceInvitation_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkspaceInvitation" ADD CONSTRAINT "WorkspaceInvitation_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "Issue"("id") ON DELETE CASCADE ON UPDATE CASCADE;
