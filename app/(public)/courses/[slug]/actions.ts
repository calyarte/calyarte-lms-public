"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function enrollInCourse(courseId: string): Promise<ApiResponse> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return { status: "error", message: "Connectez-vous pour vous inscrire" };

    await prisma.enrollment.create({
      data: { userId: session.user.id, courseId },
    });

    revalidatePath(`/courses`);
    return { status: "success", message: "Inscription réussie !" };
  } catch {
    return { status: "error", message: "Vous êtes peut-être déjà inscrit" };
  }
}

export async function toggleLessonComplete(
  lessonId: string,
  courseSlug: string,
  completed: boolean
): Promise<ApiResponse> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return { status: "error", message: "Non autorisé" };

    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: session.user.id, lessonId } },
      update: { completed, completedAt: completed ? new Date() : null },
      create: {
        userId: session.user.id,
        lessonId,
        completed,
        completedAt: completed ? new Date() : null,
      },
    });

    // Vérifier si le cours est complété pour émettre un certificat
    if (completed) {
      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        include: { chapter: { include: { course: { include: { chapters: { include: { lessons: true } } } } } } },
      });

      if (lesson) {
        const course = lesson.chapter.course;
        const allLessonIds = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
        const completedCount = await prisma.lessonProgress.count({
          where: { userId: session.user.id, lessonId: { in: allLessonIds }, completed: true },
        });

        if (completedCount === allLessonIds.length) {
          await prisma.certificate.upsert({
            where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
            update: {},
            create: { userId: session.user.id, courseId: course.id },
          });
        }
      }
    }

    revalidatePath(`/courses/${courseSlug}`);
    return { status: "success", message: completed ? "Leçon complétée !" : "Progression mise à jour" };
  } catch {
    return { status: "error", message: "Erreur" };
  }
}
