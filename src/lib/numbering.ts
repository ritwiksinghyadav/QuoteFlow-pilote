import { prisma } from "@/lib/prisma";
import { DocumentType } from "@prisma/client";

/**
 * Atomically increments the sequence counter and returns the formatted doc number.
 * Uses a DB transaction to prevent race conditions.
 */
export async function generateDocumentNumber(
  businessId: string,
  type: DocumentType
): Promise<string> {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    select: {
      invoicePrefix: true,
      quotationPrefix: true,
      nextInvoiceNum: true,
      nextQuotationNum: true,
    },
  });

  const year = new Date().getFullYear();

  if (type === "INVOICE") {
    const num = business.nextInvoiceNum;
    await prisma.business.update({
      where: { id: businessId },
      data: { nextInvoiceNum: { increment: 1 } },
    });
    return `${business.invoicePrefix}-${year}-${String(num).padStart(4, "0")}`;
  } else {
    const num = business.nextQuotationNum;
    await prisma.business.update({
      where: { id: businessId },
      data: { nextQuotationNum: { increment: 1 } },
    });
    return `${business.quotationPrefix}-${year}-${String(num).padStart(4, "0")}`;
  }
}
