-- CreateEnum
CREATE TYPE "ExamResultStatus" AS ENUM ('MAIN', 'RESERVE', 'NOT_SELECTED');

-- CreateEnum
CREATE TYPE "EnrollmentStatus" AS ENUM ('PENDING_REVIEW', 'CONFIRMED', 'WAIVED', 'AWAITING_CALL', 'NOT_PROCESSED', 'INCOMPLETE_DOCS');

-- CreateTable
CREATE TABLE "Student" (
    "id" TEXT NOT NULL,
    "citizenId" CHAR(13) NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "schoolProvince" TEXT NOT NULL,
    "schoolName" TEXT NOT NULL,
    "gpaTotal" DOUBLE PRECISION NOT NULL,
    "gpaMath" DOUBLE PRECISION NOT NULL,
    "gpaScience" DOUBLE PRECISION NOT NULL,
    "paymentSlipUrl" TEXT,
    "phase2Document1Url" TEXT,
    "phase2Document2Url" TEXT,
    "examRoom" TEXT,
    "seatNumber" TEXT,
    "examResult" "ExamResultStatus",
    "enrollmentStatus" "EnrollmentStatus" NOT NULL DEFAULT 'NOT_PROCESSED',
    "confirmationLetterUrl" TEXT,
    "enrollmentContractUrl" TEXT,
    "enrollmentFormUrl" TEXT,
    "adminNotes" TEXT,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Student_citizenId_key" ON "Student"("citizenId");

-- CreateIndex
CREATE UNIQUE INDEX "Student_email_key" ON "Student"("email");
