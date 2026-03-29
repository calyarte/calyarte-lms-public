import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { CampaignManager } from "./_components/CampaignManager";
import { CampaignEditForm } from "./_components/CampaignEditForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = await params;
  const session = await getAdminSession();
  if (!session) redirect("/login");

  const [campaign, allCourses] = await Promise.all([
    prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        courses: {
          orderBy: { order: "asc" },
          include: {
            course: {
              select: {
                id: true,
                title: true,
                category: true,
                level: true,
                status: true,
                type: true,
                platform: true,
                duration: true,
                _count: { select: { enrollments: true } },
              },
            },
          },
        },
      },
    }),
    prisma.course.findMany({
      orderBy: { title: "asc" },
      select: { id: true, title: true, category: true, type: true, status: true, platform: true },
    }),
  ]);

  if (!campaign) notFound();

  const campaignCourseIds = new Set(campaign.courses.map((cc) => cc.courseId));

  const campaignCourses = campaign.courses.map((cc) => ({
    campaignCourseId: cc.id,
    courseId: cc.course.id,
    title: cc.course.title,
    category: cc.course.category,
    level: cc.course.level as string,
    status: cc.course.status as string,
    type: cc.course.type as string,
    platform: cc.course.platform ?? "",
    duration: cc.course.duration,
    enrollments: cc.course._count.enrollments,
    order: cc.order,
  }));

  const availableCourses = allCourses
    .filter((c) => !campaignCourseIds.has(c.id))
    .map((c) => ({
      id: c.id,
      title: c.title,
      category: c.category,
      type: c.type as string,
      status: c.status as string,
      platform: c.platform ?? "",
    }));

  return (
    <>
      <div className="flex items-center gap-3">
        <Link href="/dashboard/campaigns" className={buttonVariants({ variant: "outline", size: "icon" })}>
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{campaign.name}</h1>
          {campaign.description && (
            <p className="text-sm text-muted-foreground mt-0.5">{campaign.description}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Edit form */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Informations</CardTitle>
            <CardDescription>Modifier la campagne</CardDescription>
          </CardHeader>
          <CardContent>
            <CampaignEditForm
              campaignId={campaign.id}
              defaultValues={{
                name: campaign.name,
                description: campaign.description ?? "",
                status: campaign.status as string,
                startDate: campaign.startDate ? campaign.startDate.toISOString().split("T")[0] : "",
                endDate: campaign.endDate ? campaign.endDate.toISOString().split("T")[0] : "",
              }}
            />
          </CardContent>
        </Card>

        {/* Course manager */}
        <div className="lg:col-span-2">
          <CampaignManager
            campaignId={campaign.id}
            campaignCourses={campaignCourses}
            availableCourses={availableCourses}
          />
        </div>
      </div>
    </>
  );
}
