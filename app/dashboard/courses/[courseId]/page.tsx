import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChapterManager } from "./_components/ChapterManager";
import { CourseEditForm } from "./_components/CourseEditForm";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const session = await getAdminSession();
  if (!session) redirect("/login");

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      chapters: {
        orderBy: { order: "asc" },
        include: {
          lessons: { orderBy: { order: "asc" } },
        },
      },
    },
  });

  if (!course) notFound();

  return (
    <>
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/courses"
          className={buttonVariants({ variant: "outline", size: "icon" })}
        >
          <ArrowLeft size={16} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold truncate">{course.title}</h1>
            {course.type === "External" && (
              <span className="shrink-0 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                <ExternalLink size={11} /> Externe
              </span>
            )}
          </div>
          {course.type === "External" && course.platform && (
            <p className="text-sm text-muted-foreground">via {course.platform}</p>
          )}
        </div>
        {course.type === "External" && course.externalUrl && (
          <a
            href={course.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ExternalLink size={14} className="mr-1" />
            Ouvrir
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: edit course info */}
        <Card>
          <CardHeader>
            <CardTitle>Informations de la formation</CardTitle>
            <CardDescription>Modifiez les détails</CardDescription>
          </CardHeader>
          <CardContent>
            <CourseEditForm course={course} />
          </CardContent>
        </Card>

        {/* Right: chapters & lessons OR external info */}
        {course.type === "Custom" ? (
          <Card>
            <CardHeader>
              <CardTitle>Chapitres et leçons</CardTitle>
              <CardDescription>Organisez le contenu de votre formation</CardDescription>
            </CardHeader>
            <CardContent>
              <ChapterManager courseId={course.id} chapters={course.chapters} />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Suivi de progression</CardTitle>
              <CardDescription>
                Formation externe — le contenu est hébergé sur{" "}
                {course.platform ?? "une plateforme tierce"}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm text-muted-foreground">
              <p>
                Les apprenants suivent cette formation sur la plateforme externe et reportent
                leur avancement ici.
              </p>
              {course.externalUrl && (
                <a
                  href={course.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline break-all"
                >
                  {course.externalUrl}
                </a>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
