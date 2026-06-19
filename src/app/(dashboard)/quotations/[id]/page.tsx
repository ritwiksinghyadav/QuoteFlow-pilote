import { getDocument } from "@/actions/documents";
import DocumentPreview from "@/components/document/DocumentPreview";
import DocumentActions from "@/components/document/DocumentActions";
import { AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface QuotationDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function QuotationDetailPage({ params }: QuotationDetailPageProps) {
  const { id } = await params;
  const res = await getDocument(id);

  if (!res.success || !res.document) {
    return (
      <div className="max-w-md mx-auto text-center py-12 space-y-4">
        <div className="mx-auto h-12 w-12 rounded-full bg-red-50 flex items-center justify-center text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">Quotation Not Found</h1>
        <p className="text-sm text-slate-500">
          The requested estimate does not exist or you do not have permission to view it.
        </p>
        <Link href="/quotations">
          <Button variant="outline" size="sm">Back to Quotations</Button>
        </Link>
      </div>
    );
  }

  const doc = res.document;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back to list links */}
      <div className="flex items-center gap-2">
        <Link href="/quotations">
          <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold px-2 text-slate-500 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to Quotations
          </Button>
        </Link>
      </div>

      {/* Action panel */}
      <DocumentActions
        documentId={doc.id}
        shareId={doc.shareId}
        shareEnabled={doc.shareEnabled}
        documentType={doc.type}
        status={doc.status}
        rejectionNote={doc.rejectionNote}
        convertedToId={doc.convertedToId}
        convertedFromId={doc.convertedFromId}
      />

      {/* Printable Preview Frame */}
      <div className="bg-slate-100/40 p-4 sm:p-8 rounded-2xl border border-slate-100 flex justify-center shadow-inner">
        <DocumentPreview
          data={{
            type: doc.type,
            title: doc.title || undefined,
            issueDate: doc.issueDate,
            dueDate: doc.dueDate || undefined,
            currency: doc.currency,
            discountType: doc.discountType as any,
            discountValue: doc.discountValue,
            shipping: doc.shipping,
            notes: doc.notes || undefined,
            terms: doc.terms || undefined,
            items: doc.items as any,
            taxes: doc.taxes as any,
          }}
          business={doc.business}
          client={doc.client}
          number={doc.number}
        />
      </div>
    </div>
  );
}
