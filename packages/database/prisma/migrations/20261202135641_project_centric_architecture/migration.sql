/*
  Warnings:

  - You are about to drop the column `workspaceId` on the `Team` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[workspaceId,key]` on the table `Project` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[projectId,identifier]` on the table `Team` will be added. If there are existing duplicate values, this will fail.
  - Made the column `key` on table `Project` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `projectId` to the `Team` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Team" DROP CONSTRAINT "Team_workspaceId_fkey";

-- DropIndex
DROP INDEX "Project_key_key";

-- DropIndex
DROP INDEX "Project_workspaceId_idx";

-- DropIndex
DROP INDEX "Team_workspaceId_identifier_key";

-- AlterTable
ALTER TABLE "Issue" ADD COLUMN     "teamId" TEXT,
ALTER COLUMN "type" SET DEFAULT 'TASK',
ALTER COLUMN "priority" SET DEFAULT 'MEDIUM';

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "archivedAt" TIMESTAMP(3),
ALTER COLUMN "dueDate" DROP NOT NULL,
ALTER COLUMN "startDate" DROP NOT NULL,
ALTER COLUMN "key" SET NOT NULL;

-- AlterTable
ALTER TABLE "Team" DROP COLUMN "workspaceId",
ADD COLUMN     "projectId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Issue_teamId_idx" ON "Issue"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "Project_workspaceId_key_key" ON "Project"("workspaceId", "key");

-- CreateIndex
CREATE INDEX "ProjectMember_userId_idx" ON "ProjectMember"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Team_projectId_identifier_key" ON "Team"("projectId", "identifier");

-- CreateIndex
CREATE INDEX "TeamMember_userId_idx" ON "TeamMember"("userId");

-- AddForeignKey
ALTER TABLE "Issue" ADD CONSTRAINT "Issue_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
