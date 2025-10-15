/*
  Warnings:

  - You are about to drop the column `adminNotes` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `confirmationLetterUrl` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `enrollmentContractUrl` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `enrollmentFormUrl` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `examResult` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `phase2Document2Url` on the `Student` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Student" DROP COLUMN "adminNotes",
DROP COLUMN "confirmationLetterUrl",
DROP COLUMN "enrollmentContractUrl",
DROP COLUMN "enrollmentFormUrl",
DROP COLUMN "examResult",
DROP COLUMN "phase2Document2Url",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "laserCode" DROP NOT NULL;

-- DropEnum
DROP TYPE "public"."ExamResultStatus";
