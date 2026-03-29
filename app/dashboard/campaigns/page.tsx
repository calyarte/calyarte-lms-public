import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { CampaignsTable } from "./_components/CampaignsTable";

export default async function CampaignsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/login");

  const campaigns = await prisma.campaign.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { courses: true } },
    },
  });

  const rows = campaigns.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description ?? "",
    status: c.status as string,
    startDate: c.startDate ? c.startDate.toLocaleDateString("fr-FR") : "",
    endDate: c.endDate ? c.endDate.toLocaleDateString("fr-FR") : "",
    courseCount: c._count.courses,
    createdAt: c.createdAt.toLocaleDateString("fr-FR"),
  }));

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Campagnes de formation</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Groupez vos formations en programmes et suivez l&apos;évolution des apprenants
          </p>
        </div>
        <Link className={buttonVariants()} href="/dashboard/campaigns/create">
          Nouvelle campagne
        </Link>
      </div>

      <CampaignsTable campaigns={rows} />
    </>
  );
}
