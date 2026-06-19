"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { documentSchema, DocumentInput } from "@/lib/validations";
import { generateDocumentNumber } from "@/lib/numbering";
import { calcTotals } from "@/lib/calculations";
import { revalidatePath } from "next/cache";
import { DocumentStatus, DocumentType } from "@prisma/client";

async function getSessionUserOrThrow() {
  const session = await auth();
  if (!session || !session.user || !session.user.id) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

export async function createDocument(data: DocumentInput) {
  try {
    const user = await getSessionUserOrThrow();
    const parsed = documentSchema.safeParse(data);
    if (!parsed.success) {
      return { error: parsed.error.issues[0].message };
    }

    const docData = parsed.data;

    // Verify user owns business
    const business = await prisma.business.findFirst({
      where: { id: docData.businessId, userId: user.id! },
    });

    if (!business) {
      return { error: "Access denied to business" };
    }

    // Generate document number atomically
    const number = await generateDocumentNumber(docData.businessId, docData.type);

    // Calculate totals
    const totals = calcTotals(
      docData.items,
      docData.taxes,
      docData.discountType as any,
      docData.discountValue,
      docData.shipping
    );

    const document = await prisma.$transaction(async (tx) => {
      return tx.document.create({
        data: {
          businessId: docData.businessId,
          clientId: docData.clientId || null,
          type: docData.type,
          status: "DRAFT",
          number,
          title: docData.title || null,
          issueDate: new Date(docData.issueDate),
          dueDate: docData.dueDate ? new Date(docData.dueDate) : null,
          currency: docData.currency,
          discountType: docData.discountType,
          discountValue: docData.discountValue,
          discountAmount: totals.discountAmount,
          shipping: docData.shipping,
          subtotal: totals.subtotal,
          taxAmount: totals.taxAmount,
          total: totals.total,
          notes: docData.notes || null,
          terms: docData.terms || null,
          items: {
            create: docData.items.map((item, idx) => ({
              position: idx,
              name: item.name,
              description: item.description || null,
              quantity: item.quantity,
              unit: item.unit || null,
              unitPrice: item.unitPrice,
              total: Math.round(item.quantity * item.unitPrice * 100) / 100,
            })),
          },
          taxes: {
            create: docData.taxes.map((tax) => ({
              name: tax.name,
              rate: tax.rate,
              amount: Math.round((totals.subtotal - totals.discountAmount) * tax.rate / 100 * 100) / 100,
            })),
          },
        },
      });
    });

    revalidatePath("/quotations");
    revalidatePath("/invoices");
    revalidatePath("/");
    return { success: true, document };
  } catch (error: any) {
    return { error: error.message || "Failed to create document" };
  }
}

export async function updateDocument(id: string, data: DocumentInput) {
  try {
    const user = await getSessionUserOrThrow();
    const parsed = documentSchema.safeParse(data);
    if (!parsed.success) {
      return { error: parsed.error.issues[0].message };
    }

    const docData = parsed.data;

    // Verify user owns business & document
    const document = await prisma.document.findFirst({
      where: {
        id,
        business: { userId: user.id! },
      },
    });

    if (!document) {
      return { error: "Document not found or access denied" };
    }

    // Calculate totals
    const totals = calcTotals(
      docData.items,
      docData.taxes,
      docData.discountType as any,
      docData.discountValue,
      docData.shipping
    );

    const updated = await prisma.$transaction(async (tx) => {
      // Delete old items & taxes
      await tx.documentItem.deleteMany({ where: { documentId: id } });
      await tx.documentTax.deleteMany({ where: { documentId: id } });

      return tx.document.update({
        where: { id },
        data: {
          clientId: docData.clientId || null,
          title: docData.title || null,
          issueDate: new Date(docData.issueDate),
          dueDate: docData.dueDate ? new Date(docData.dueDate) : null,
          currency: docData.currency,
          discountType: docData.discountType,
          discountValue: docData.discountValue,
          discountAmount: totals.discountAmount,
          shipping: docData.shipping,
          subtotal: totals.subtotal,
          taxAmount: totals.taxAmount,
          total: totals.total,
          notes: docData.notes || null,
          terms: docData.terms || null,
          items: {
            create: docData.items.map((item, idx) => ({
              position: idx,
              name: item.name,
              description: item.description || null,
              quantity: item.quantity,
              unit: item.unit || null,
              unitPrice: item.unitPrice,
              total: Math.round(item.quantity * item.unitPrice * 100) / 100,
            })),
          },
          taxes: {
            create: docData.taxes.map((tax) => ({
              name: tax.name,
              rate: tax.rate,
              amount: Math.round((totals.subtotal - totals.discountAmount) * tax.rate / 100 * 100) / 100,
            })),
          },
        },
      });
    });

    revalidatePath(`/invoices/${id}`);
    revalidatePath(`/quotations/${id}`);
    revalidatePath("/invoices");
    revalidatePath("/quotations");
    revalidatePath("/");
    return { success: true, document: updated };
  } catch (error: any) {
    return { error: error.message || "Failed to update document" };
  }
}

export async function deleteDocument(id: string) {
  try {
    const user = await getSessionUserOrThrow();

    const document = await prisma.document.findFirst({
      where: {
        id,
        business: { userId: user.id! },
      },
    });

    if (!document) {
      return { error: "Document not found or access denied" };
    }

    await prisma.document.delete({
      where: { id },
    });

    revalidatePath("/invoices");
    revalidatePath("/quotations");
    revalidatePath("/");
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to delete document" };
  }
}

export async function convertQuotationToInvoice(quotationId: string) {
  try {
    const user = await getSessionUserOrThrow();

    // Verify quotation
    const quotation = await prisma.document.findFirst({
      where: {
        id: quotationId,
        type: "QUOTATION",
        business: { userId: user.id! },
      },
      include: {
        items: true,
        taxes: true,
      },
    });

    if (!quotation) {
      return { error: "Quotation not found or access denied" };
    }

    if (quotation.convertedToId) {
      return { error: "Quotation already converted to an invoice" };
    }

    // Generate invoice number atomically
    const invoiceNumber = await generateDocumentNumber(quotation.businessId, "INVOICE");

    const invoice = await prisma.$transaction(async (tx) => {
      // Create invoice
      const inv = await tx.document.create({
        data: {
          businessId: quotation.businessId,
          clientId: quotation.clientId,
          type: "INVOICE",
          status: "DRAFT",
          number: invoiceNumber,
          title: quotation.title ? `Invoice for ${quotation.title}` : `Invoice from Quotation ${quotation.number}`,
          issueDate: new Date(),
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Default due date 14 days later
          currency: quotation.currency,
          discountType: quotation.discountType,
          discountValue: quotation.discountValue,
          discountAmount: quotation.discountAmount,
          shipping: quotation.shipping,
          subtotal: quotation.subtotal,
          taxAmount: quotation.taxAmount,
          total: quotation.total,
          notes: quotation.notes,
          terms: quotation.terms,
          convertedFromId: quotation.id,
          items: {
            create: quotation.items.map((item) => ({
              position: item.position,
              name: item.name,
              description: item.description,
              quantity: item.quantity,
              unit: item.unit,
              unitPrice: item.unitPrice,
              total: item.total,
            })),
          },
          taxes: {
            create: quotation.taxes.map((tax) => ({
              name: tax.name,
              rate: tax.rate,
              amount: tax.amount,
            })),
          },
        },
      });

      // Update original quotation status & link to invoice
      await tx.document.update({
        where: { id: quotation.id },
        data: {
          status: "ACCEPTED",
          convertedToId: inv.id,
        },
      });

      return inv;
    });

    revalidatePath("/invoices");
    revalidatePath("/quotations");
    revalidatePath("/");
    return { success: true, invoice };
  } catch (error: any) {
    return { error: error.message || "Failed to convert quotation" };
  }
}

export async function updateDocumentStatus(
  id: string,
  status: DocumentStatus,
  rejectionNote?: string
) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    // Fetch document details first
    const document = await prisma.document.findUnique({
      where: { id },
      include: { business: true },
    });

    if (!document) {
      return { error: "Document not found" };
    }

    const isOwner = userId === document.business.userId;

    // Security Rules:
    // 1. Owner can change anything
    // 2. Public can ONLY change share-enabled Quotations to ACCEPTED or REJECTED
    if (!isOwner) {
      const isPublicQuoUpdate =
        document.type === "QUOTATION" &&
        document.shareEnabled &&
        (status === "ACCEPTED" || status === "REJECTED");

      if (!isPublicQuoUpdate) {
        return { error: "Unauthorized status update" };
      }
    }

    const isPaid = status === "PAID";
    const paidAt = isPaid ? new Date() : null;

    const updated = await prisma.document.update({
      where: { id },
      data: {
        status,
        isPaid,
        paidAt,
        rejectionNote: status === "REJECTED" ? rejectionNote || null : null,
      },
    });

    revalidatePath(`/invoices/${id}`);
    revalidatePath(`/quotations/${id}`);
    revalidatePath("/invoices");
    revalidatePath("/quotations");
    revalidatePath(`/share/${document.shareId}`);
    return { success: true, document: updated };
  } catch (error: any) {
    return { error: error.message || "Failed to update status" };
  }
}

export async function toggleShareEnabled(id: string, enabled: boolean) {
  try {
    const user = await getSessionUserOrThrow();

    const document = await prisma.document.findFirst({
      where: {
        id,
        business: { userId: user.id! },
      },
    });

    if (!document) {
      return { error: "Document not found or access denied" };
    }

    const updated = await prisma.document.update({
      where: { id },
      data: {
        shareEnabled: enabled,
      },
    });

    revalidatePath(`/invoices/${id}`);
    revalidatePath(`/quotations/${id}`);
    return { success: true, document: updated };
  } catch (error: any) {
    return { error: error.message || "Failed to toggle sharing" };
  }
}

export async function getDocuments(type?: DocumentType, businessId?: string) {
  try {
    const user = await getSessionUserOrThrow();
    const whereClause: any = {
      business: { userId: user.id! },
    };

    if (type) {
      whereClause.type = type;
    }
    if (businessId) {
      whereClause.businessId = businessId;
    }

    const list = await prisma.document.findMany({
      where: whereClause,
      include: {
        client: {
          select: { name: true, email: true },
        },
        business: {
          select: { name: true },
        },
      },
      orderBy: { issueDate: "desc" },
    });

    return { success: true, list };
  } catch (error: any) {
    return { error: error.message || "Failed to fetch documents", list: [] };
  }
}

export async function getDocument(id: string) {
  try {
    const user = await getSessionUserOrThrow();

    const document = await prisma.document.findFirst({
      where: {
        id,
        business: { userId: user.id! },
      },
      include: {
        items: {
          orderBy: { position: "asc" },
        },
        taxes: true,
        client: true,
        business: true,
      },
    });

    if (!document) return { error: "Document not found" };
    return { success: true, document };
  } catch (error: any) {
    return { error: error.message || "Failed to fetch document" };
  }
}

export async function getPublicDocumentByShareId(shareId: string) {
  try {
    const document = await prisma.document.findFirst({
      where: {
        shareId,
        shareEnabled: true,
      },
      include: {
        items: {
          orderBy: { position: "asc" },
        },
        taxes: true,
        client: true,
        business: true,
      },
    });

    if (!document) return { error: "Document not found or sharing disabled" };

    // Record view activity asynchronously (ignore errors to avoid blocking UI render)
    prisma.document.update({
      where: { id: document.id },
      data: {
        viewCount: { increment: 1 },
        lastViewedAt: new Date(),
      },
    }).catch(console.error);

    return { success: true, document };
  } catch (error: any) {
    return { error: error.message || "Failed to fetch public document" };
  }
}
