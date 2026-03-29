"use server";

import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zodSchemas";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) throw new Error("Non autorisé");
  return session;
}

// ─── Course ──────────────────────────────────────────────

export async function updateCourse(
  courseId: string,
  values: CourseSchemaType
): Promise<ApiResponse> {
  try {
    await requireAdmin();

    const validation = courseSchema.safeParse(values);
    if (!validation.success) return { status: "error", message: "Données invalides" };

    await prisma.course.update({
      where: { id: courseId },
      data: validation.data,
    });

    revalidatePath(`/dashboard/courses/${courseId}`);
    return { status: "success", message: "Formation mise à jour" };
  } catch {
    return { status: "error", message: "Échec de la mise à jour" };
  }
}

// ─── Chapters ────────────────────────────────────────────

export async function createChapter(
  courseId: string,
  title: string
): Promise<ApiResponse> {
  try {
    await requireAdmin();

    const count = await prisma.chapter.count({ where: { courseId } });

    await prisma.chapter.create({
      data: { title, courseId, order: count },
    });

    revalidatePath(`/dashboard/courses/${courseId}`);
    return { status: "success", message: "Chapitre créé" };
  } catch {
    return { status: "error", message: "Échec de la création du chapitre" };
  }
}

export async function updateChapter(
  chapterId: string,
  title: string
): Promise<ApiResponse> {
  try {
    await prisma.chapter.update({ where: { id: chapterId }, data: { title } });
    return { status: "success", message: "Chapitre mis à jour" };
  } catch {
    return { status: "error", message: "Échec" };
  }
}

export async function deleteChapter(
  courseId: string,
  chapterId: string
): Promise<ApiResponse> {
  try {
    await prisma.chapter.delete({ where: { id: chapterId } });
    revalidatePath(`/dashboard/courses/${courseId}`);
    return { status: "success", message: "Chapitre supprimé" };
  } catch {
    return { status: "error", message: "Échec de la suppression" };
  }
}

// ─── Lessons ─────────────────────────────────────────────

export async function createLesson(
  courseId: string,
  chapterId: string,
  data: { title: string; type: "Video" | "Text"; videoUrl?: string; content?: string; duration?: number }
): Promise<ApiResponse> {
  try {
    const count = await prisma.lesson.count({ where: { chapterId } });

    await prisma.lesson.create({
      data: {
        title: data.title,
        type: data.type,
        videoUrl: data.videoUrl ?? null,
        content: data.content ?? null,
        duration: data.duration ?? null,
        order: count,
        chapterId,
      },
    });

    revalidatePath(`/dashboard/courses/${courseId}`);
    return { status: "success", message: "Leçon créée" };
  } catch {
    return { status: "error", message: "Échec de la création de la leçon" };
  }
}

export async function updateLesson(
  courseId: string,
  lessonId: string,
  data: { title: string; type: "Video" | "Text"; videoUrl?: string; content?: string; duration?: number }
): Promise<ApiResponse> {
  try {
    await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        title: data.title,
        type: data.type,
        videoUrl: data.videoUrl ?? null,
        content: data.content ?? null,
        duration: data.duration ?? null,
      },
    });

    revalidatePath(`/dashboard/courses/${courseId}`);
    return { status: "success", message: "Leçon mise à jour" };
  } catch {
    return { status: "error", message: "Échec de la mise à jour" };
  }
}

export async function deleteLesson(
  courseId: string,
  lessonId: string
): Promise<ApiResponse> {
  try {
    await prisma.lesson.delete({ where: { id: lessonId } });
    revalidatePath(`/dashboard/courses/${courseId}`);
    return { status: "success", message: "Leçon supprimée" };
  } catch {
    return { status: "error", message: "Échec de la suppression" };
  }
}
