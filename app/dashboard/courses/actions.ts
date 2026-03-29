"use server";

import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { revalidatePath } from "next/cache";

export async function deleteCourse(courseId: string): Promise<ApiResponse> {
  try {
    const session = await getAdminSession();
    if (!session) return { status: "error", message: "Non autorisé" };

    await prisma.course.delete({ where: { id: courseId } });

    revalidatePath("/dashboard/courses");
    return { status: "success", message: "Formation supprimée" };
  } catch {
    return { status: "error", message: "Échec de la suppression" };
  }
}
