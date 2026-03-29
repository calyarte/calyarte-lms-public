import { prisma } from "@/lib/db";
import { BookOpen } from "lucide-react";
import { CoursesClient } from "./_components/CoursesClient";

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({
    where: { status: "Published" },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { enrollments: true, chapters: true } },
    },
  });

  const rows = courses.map((c) => ({
    id: c.id,
    title: c.title,
    smallDescription: c.smallDescription,
    fileKey: c.fileKey,
    category: c.category,
    level: c.level as string,
    type: c.type as string,
    platform: c.platform,
    duration: c.duration,
    price: c.price,
    slug: c.slug,
    enrollments: c._count.enrollments,
    chapters: c._count.chapters,
  }));

  const categories = [...new Set(courses.map((c) => c.category))].sort();

  return (
    <section className="py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Formations disponibles</h1>
        <p className="text-muted-foreground text-sm">
          {courses.length} formation{courses.length !== 1 ? "s" : ""} publiée{courses.length !== 1 ? "s" : ""}
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-muted-foreground">
          <BookOpen size={40} className="mb-3 opacity-30" />
          <p>Aucune formation disponible pour l&apos;instant.</p>
        </div>
      ) : (
        <CoursesClient courses={rows} categories={categories} />
      )}
    </section>
  );
}
