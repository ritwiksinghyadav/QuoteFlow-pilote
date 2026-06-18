import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { renderToStream } from "@react-pdf/renderer";
import DocumentPDF from "@/components/pdf/DocumentPDF";
import React from "react";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();

    // Fetch document details
    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: { position: "asc" },
        },
        taxes: true,
        client: true,
        business: true,
      },
    });

    if (!document) {
      return new Response("Document not found", { status: 404 });
    }

    // Auth check
    const isOwner = session?.user?.id === document.business.userId;
    const isPublicAccessible = document.shareEnabled;

    if (!isOwner && !isPublicAccessible) {
      return new Response("Unauthorized access", { status: 401 });
    }

    // Render PDF component to stream
    // Create the element using React.createElement to avoid JSX tsx compiler issues inside route
    const pdfElement = React.createElement(DocumentPDF, { documentData: document });
    const stream = await renderToStream(pdfElement as any);

    return new Response(stream as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${document.number}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error("PDF generation error:", error);
    return new Response(error.message || "Failed to generate PDF", { status: 500 });
  }
}
