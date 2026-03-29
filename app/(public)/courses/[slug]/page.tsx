import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { BookOpen, CheckCircle2, Circle, Clock, GraduationCap, Users } from "lucide-react";
import { EnrollButton } from "./_components/EnrollButton";
import { LessonItem } from "./_components/LessonItem";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  const course = await prisma.course.findUnique({
    where: { slug, status: "Published" },
    include: {
      chapters: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
            include: {
              progress: session
                ? { where: { userId: session.user.id } }
                : false,
            },
          },
        },
      },
      _count: { select: { enrollments: true } },
    },
  });

  if (!course) notFound();

  const isEnrolled = session
    ? !!(await prisma.enrollment.findUnique({
        where: {
          userId_courseId: { userId: session.user.id, courseId: course.id },
        },
      }))
    : false;

  const hasCertificate = session && isEnrolled
    ? !!(await prisma.certificate.findUnique({
        where: {
          userId_courseId: { userId: session.user.id, courseId: course.id },
        },
      }))
    : false;

  const allLessons = course.chapters.flatMap((c) => c.lessons);
  const completedCount = allLessons.filter((l) => {
    const progress = l.progress;
    return Array.isArray(progress) && progress[0]?.completed === true;
  }).length;
  const total = allLessons.length;
  const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return (
    <div className="py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left: course info */}
      <div className="lg:col-span-2 space-y-6">
        {/* Header */}
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="outline">{course.category}</Badge>
            <Badge variant="outline">{course.level}</Badge>
          </div>
          <h1 className="text-3xl font-bold">{course.title}</h1>
          <p className="text-muted-foreground">{course.smallDescription}</p>

          <div className="flex gap-4 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1"><Clock size={14} />{course.duration}h</span>
            <span className="flex items-center gap-1"><Users size={14} />{course._count.enrollments} inscrit(s)</span>
            <span className="flex items-center gap-1"><BookOpen size={14} />{course.chapters.length} chapitre(s)</span>
          </div>
        </div>

        {/* Thumbnail */}
        {course.fileKey && (
          <div className="relative h-64 rounded-lg overflow-hidden bg-muted">
            <Image src={course.fileKey} alt={course.title} fill className="object-cover" unoptimized />
          </div>
        )}

        {/* Description */}
        <div>
          <h2 className="text-xl font-semibold mb-2">Description</h2>
          <p className="text-muted-foreground leading-relaxed">{course.description}</p>
        </div>

        {/* Chapters */}
        <div>
          <h2 className="text-xl font-semibold mb-3">Contenu du cours</h2>
          <div className="space-y-3">
            {course.chapters.map((chapter) => (
              <div key={chapter.id} className="border rounded-lg overflow-hidden">
                <div className="bg-muted/40 px-4 py-3 font-medium text-sm">
                  {chapter.title}
                  <span className="ml-2 text-muted-foreground font-normal">
                    ({chapter.lessons.length} leçon(s))
                  </span>
                </div>
                <div className="divide-y">
                  {chapter.lessons.map((lesson) => {
                    const isDone = Array.isArray(lesson.progress) && lesson.progress[0]?.completed === true;
                    return (
                      <LessonItem
                        key={lesson.id}
                        lesson={lesson}
                        isDone={isDone}
                        isEnrolled={isEnrolled}
                        courseSlug={slug}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: enrollment sidebar */}
      <div className="space-y-4">
        <Card className="sticky top-24">
          <CardHeader>
            <CardTitle className="text-lg">
              {course.price === 0 ? "Formation gratuite" : `$${course.price}`}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isEnrolled && total > 0 && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Progression</span>
                  <span>{pct}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{completedCount}/{total} leçons complétées</p>
              </div>
            )}

            {hasCertificate && (
              <div className="flex items-center gap-2 text-green-600 text-sm font-medium bg-green-50 rounded-md px-3 py-2">
                <GraduationCap size={16} />
                Certificat obtenu !
              </div>
            )}

            <EnrollButton
              courseId={course.id}
              isEnrolled={isEnrolled}
              isLoggedIn={!!session}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
