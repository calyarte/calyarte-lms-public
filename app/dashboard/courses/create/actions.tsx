"use server";

import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { courseSchema, CourseSchemaType } from "@/lib/zodSchemas";
import { redirect } from "next/navigation";

async function getAdminUserId(): Promise<string> {
  const user = await prisma.user.findFirst({ where: { role: "admin" } });
  if (!user) throw new Error("Aucun utilisateur admin trouvé");
  return user.id;
}

export async function CreateCourse(values: CourseSchemaType): Promise<ApiResponse> {
  try {
    const session = await getAdminSession();
    if (!session) return { status: "error", message: "Non autorisé" };

    const validation = courseSchema.safeParse(values);
    if (!validation.success) {
      const firstError = validation.error.errors[0]?.message ?? "Données invalides";
      return { status: "error", message: firstError };
    }

    const { type, externalUrl, platform, fileKey, ...rest } = validation.data;
    const userId = await getAdminUserId();

    await prisma.course.create({
      data: {
        ...rest,
        type,
        externalUrl: externalUrl || null,
        platform: platform || null,
        fileKey: fileKey || "",
        userId,
      },
    });

    return { status: "success", message: "Formation créée avec succès" };
  } catch (error) {
    console.error("[CreateCourse]", error);
    return { status: "error", message: "Échec de la création" };
  }
}
