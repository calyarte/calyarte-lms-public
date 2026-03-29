import { buttonVariants } from "@/components/ui/button";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CoursesTable } from "./_components/CoursesTable";

export default async function CoursesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/login");

  const courses = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { enrollments: true, chapters: true } },
    },
  });

  const rows = courses.map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    level: c.level as string,
    status: c.status as string,
    price: c.price,
    duration: c.duration,
    createdAt: c.createdAt.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
    enrollments: c._count.enrollments,
    chapters: c._count.chapters,
  }));

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Formations</h1>
        <Link className={buttonVariants()} href="/dashboard/courses/create">
          Créer une formation
        </Link>
      </div>

      <CoursesTable courses={rows} />
    </>
  );
}
