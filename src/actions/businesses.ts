"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { businessSchema, BusinessInput } from "@/lib/validations";
import { revalidatePath } from "next/cache";

async function getSessionUserOrThrow() {
  const session = await auth();
  if (!session || !session.user || !session.user.id) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

export async function createBusiness(data: BusinessInput) {
  try {
    const user = await getSessionUserOrThrow();
    const parsed = businessSchema.safeParse(data);
    if (!parsed.success) {
      return { error: parsed.error.issues[0].message };
    }

    const business = await prisma.business.create({
      data: {
        ...parsed.data,
        userId: user.id!,
      },
    });

    revalidatePath("/businesses");
    return { success: true, business };
  } catch (error: any) {
    return { error: error.message || "Failed to create business" };
  }
}

export async function updateBusiness(id: string, data: Partial<BusinessInput>) {
  try {
    const user = await getSessionUserOrThrow();
    const business = await prisma.business.findFirst({
      where: { id, userId: user.id },
    });

    if (!business) {
      return { error: "Business not found or access denied" };
    }

    const updated = await prisma.business.update({
      where: { id },
      data,
    });

    revalidatePath(`/businesses/${id}`);
    revalidatePath("/businesses");
    return { success: true, business: updated };
  } catch (error: any) {
    return { error: error.message || "Failed to update business" };
  }
}

export async function deleteBusiness(id: string) {
  try {
    const user = await getSessionUserOrThrow();
    const business = await prisma.business.findFirst({
      where: { id, userId: user.id },
    });

    if (!business) {
      return { error: "Business not found or access denied" };
    }

    await prisma.business.delete({
      where: { id },
    });

    revalidatePath("/businesses");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to delete business" };
  }
}

export async function getBusinesses() {
  try {
    const user = await getSessionUserOrThrow();
    const list = await prisma.business.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, list };
  } catch (error: any) {
    return { error: error.message || "Failed to fetch businesses", list: [] };
  }
}

export async function getBusiness(id: string) {
  try {
    const user = await getSessionUserOrThrow();
    const business = await prisma.business.findFirst({
      where: { id, userId: user.id },
    });
    if (!business) return { error: "Business not found" };
    return { success: true, business };
  } catch (error: any) {
    return { error: error.message || "Failed to fetch business" };
  }
}
