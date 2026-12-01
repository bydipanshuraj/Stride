-- CreateEnum
CREATE TYPE "TeamRole" AS ENUM ('ADMIN', 'MEMBER');

-- AlterTable
ALTER TABLE "Team" ADD COLUMN     "role" "TeamRole" NOT NULL DEFAULT 'MEMBER';
