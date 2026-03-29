"use server";

import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { campaignSchema, CampaignSchemaType } from "@/lib/zodSchemas";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) throw new Error("Non autorisé");
  return session;
}

export async function createCampaign(values: CampaignSchemaType): Promise<ApiResponse> {
  try {
    await requireAdmin();
    const v = campaignSchema.safeParse(values);
    if (!v.success) return { status: "error", message: "Données invalides" };

    const { name, description, status, startDate, endDate } = v.data;

    await prisma.campaign.create({
      data: {
        name,
        description: description || null,
        status,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    revalidatePath("/dashboard/campaigns");
    return { status: "success", message: "Campagne créée" };
  } catch (e) {
    console.error(e);
    return { status: "error", message: "Échec de la création" };
  }
}

export async function updateCampaign(
  campaignId: string,
  values: CampaignSchemaType
): Promise<ApiResponse> {
  try {
    await requireAdmin();
    const v = campaignSchema.safeParse(values);
    if (!v.success) return { status: "error", message: "Données invalides" };

    const { name, description, status, startDate, endDate } = v.data;

    await prisma.campaign.update({
      where: { id: campaignId },
      data: {
        name,
        description: description || null,
        status,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    revalidatePath(`/dashboard/campaigns/${campaignId}`);
    return { status: "success", message: "Campagne mise à jour" };
  } catch (e) {
    console.error(e);
    return { status: "error", message: "Échec de la mise à jour" };
  }
}

export async function deleteCampaign(campaignId: string): Promise<ApiResponse> {
  try {
    await requireAdmin();
    await prisma.campaign.delete({ where: { id: campaignId } });
    revalidatePath("/dashboard/campaigns");
    return { status: "success", message: "Campagne supprimée" };
  } catch (e) {
    console.error(e);
    return { status: "error", message: "Échec de la suppression" };
  }
}

export async function addCourseToCampaign(
  campaignId: string,
  courseId: string
): Promise<ApiResponse> {
  try {
    await requireAdmin();
    const count = await prisma.campaignCourse.count({ where: { campaignId } });
    await prisma.campaignCourse.create({
      data: { campaignId, courseId, order: count },
    });
    revalidatePath(`/dashboard/campaigns/${campaignId}`);
    return { status: "success", message: "Formation ajoutée à la campagne" };
  } catch (e: unknown) {
    if ((e as { code?: string }).code === "P2002") {
      return { status: "error", message: "Cette formation est déjà dans la campagne" };
    }
    console.error(e);
    return { status: "error", message: "Échec de l'ajout" };
  }
}

export async function removeCourseFromCampaign(
  campaignId: string,
  courseId: string
): Promise<ApiResponse> {
  try {
    await requireAdmin();
    await prisma.campaignCourse.deleteMany({ where: { campaignId, courseId } });
    revalidatePath(`/dashboard/campaigns/${campaignId}`);
    return { status: "success", message: "Formation retirée de la campagne" };
  } catch (e) {
    console.error(e);
    return { status: "error", message: "Échec de la suppression" };
  }
}
