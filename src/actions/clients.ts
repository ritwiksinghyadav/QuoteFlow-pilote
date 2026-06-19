"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { clientSchema, ClientInput } from "@/lib/validations";
import { revalidatePath } from "next/cache";

async function getSessionUserOrThrow() {
  const session = await auth();
  if (!session || !session.user || !session.user.id) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

export async function createClient(data: ClientInput) {
  try {
    const user = await getSessionUserOrThrow();
    const parsed = clientSchema.safeParse(data);
    if (!parsed.success) {
      return { error: parsed.error.issues[0].message };
    }

    // Verify user owns the business
    const business = await prisma.business.findFirst({
      where: { id: parsed.data.businessId, userId: user.id! },
    });

    if (!business) {
      return { error: "Access denied to business" };
    }

    const client = await prisma.client.create({
      data: parsed.data,
    });

    revalidatePath("/clients");
    return { success: true, client };
  } catch (error: any) {
    return { error: error.message || "Failed to create client" };
  }
}

export async function updateClient(id: string, data: Partial<ClientInput>) {
  try {
    const user = await getSessionUserOrThrow();

    // Verify client belongs to a business owned by user
    const client = await prisma.client.findFirst({
      where: {
        id,
        business: { userId: user.id },
      },
    });

    if (!client) {
      return { error: "Client not found or access denied" };
    }

    const updated = await prisma.client.update({
      where: { id },
      data,
    });

    revalidatePath("/clients");
    revalidatePath(`/clients/${id}`);
    return { success: true, client: updated };
  } catch (error: any) {
    return { error: error.message || "Failed to update client" };
  }
}

export async function deleteClient(id: string) {
  try {
    const user = await getSessionUserOrThrow();

    // Verify client belongs to a business owned by user
    const client = await prisma.client.findFirst({
      where: {
        id,
        business: { userId: user.id },
      },
    });

    if (!client) {
      return { error: "Client not found or access denied" };
    }

    await prisma.client.delete({
      where: { id },
    });

    revalidatePath("/clients");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to delete client" };
  }
}

export async function getClients(businessId?: string) {
  try {
    const user = await getSessionUserOrThrow();
    const whereClause: any = {
      business: { userId: user.id },
    };

    if (businessId) {
      whereClause.businessId = businessId;
    }

    const list = await prisma.client.findMany({
      where: whereClause,
      include: {
        business: {
          select: { name: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return { success: true, list };
  } catch (error: any) {
    return { error: error.message || "Failed to fetch clients", list: [] };
  }
}

export async function getClient(id: string) {
  try {
    const user = await getSessionUserOrThrow();
    const client = await prisma.client.findFirst({
      where: {
        id,
        business: { userId: user.id },
      },
      include: {
        business: {
          select: { name: true, currency: true },
        },
        documents: {
          orderBy: { issueDate: "desc" },
          take: 10,
        },
      },
    });

    if (!client) return { error: "Client not found" };
    return { success: true, client };
  } catch (error: any) {
    return { error: error.message || "Failed to fetch client" };
  }
}
