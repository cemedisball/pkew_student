/*
  Warnings:

  - Added the required column `laserCode` to the `Student` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "EnrollmentStatus" ADD VALUE 'AWAITING_USER_ACTION';

-- AlterTable
ALTER TABLE "Student" ADD COLUMN     "laserCode" TEXT NOT NULL,
ALTER COLUMN "lastName" DROP NOT NULL;
