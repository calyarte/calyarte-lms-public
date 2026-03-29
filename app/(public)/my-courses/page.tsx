import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { BookOpen, CheckCircle2, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default async function MyCoursesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.user.id },
    include: {
      course: {
        include: {
          chapters: {
            include: {
              lessons: {
                include: {
                  progress: {
                    where: { userId: session.user.id },
                  },
                },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <section className="py-12">
        <h1 className="text-3xl font-bold mb-2">Mes formations</h1>
        <p className="text-muted-foreground mb-8">
          {enrollments.length} formation(s) suivie(s)
        </p>

        {enrollments.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <BookOpen size={40} className="mx-auto mb-4 opacity-40" />
            <p>Vous n&apos;êtes inscrit à aucune formation.</p>
            <Link href="/courses" className={`${buttonVariants()} mt-4 inline-flex`}>
              Découvrir les formations
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {enrollments.map(({ course }) => {
              const allLessons = course.chapters.flatMap((c) => c.lessons);
              const completedCount = allLessons.filter(
                (l) => l.progress[0]?.completed
              ).length;
              const total = allLessons.length;
              const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
              const isComplete = total > 0 && completedCount === total;

              return (
                <Card key={course.id} className="flex flex-col overflow-hidden">
                  <div className="relative h-40 bg-muted">
                    {course.fileKey ? (
                      <Image
                        src={course.fileKey}
                        alt={course.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <BookOpen size={32} className="opacity-30 text-muted-foreground" />
                      </div>
                    )}
                    {isComplete && (
                      <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                        <CheckCircle2 size={40} className="text-green-600" />
                      </div>
                    )}
                  </div>

                  <CardHeader className="pb-2">
                    <CardTitle className="text-base line-clamp-2">{course.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {course.smallDescription}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="pb-2">
                    {/* Progress bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{completedCount}/{total} leçons</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {course.duration}h
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen size={12} />
                        {course.chapters.length} chapitre(s)
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="mt-auto">
                    <Link
                      href={`/courses/${course.slug}`}
                      className={buttonVariants({ className: "w-full" })}
                    >
                      {pct === 0 ? "Commencer" : isComplete ? "Revoir" : "Continuer"}
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
