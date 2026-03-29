-- CreateEnum
CREATE TYPE "public"."CourseType" AS ENUM ('Custom', 'External');

-- AlterTable
ALTER TABLE "public"."Course" ADD COLUMN     "externalUrl" TEXT,
ADD COLUMN     "platform" TEXT,
ADD COLUMN     "type" "public"."CourseType" NOT NULL DEFAULT 'Custom',
ALTER COLUMN "fileKey" SET DEFAULT '',
ALTER COLUMN "price" SET DEFAULT 0;

-- CreateTable
CREATE TABLE "public"."Campaign" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" "public"."Status" NOT NULL DEFAULT 'Draft',
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CampaignCourse" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CampaignCourse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CampaignCourse_campaignId_courseId_key" ON "public"."CampaignCourse"("campaignId", "courseId");

-- AddForeignKey
ALTER TABLE "public"."CampaignCourse" ADD CONSTRAINT "CampaignCourse_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "public"."Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CampaignCourse" ADD CONSTRAINT "CampaignCourse_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "public"."Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
