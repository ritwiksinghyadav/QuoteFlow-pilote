import { getPublicDocumentByShareId } from "@/actions/documents";
import DocumentPreview from "@/components/document/DocumentPreview";
import PublicActions from "@/components/share/PublicActions";
import { AlertCircle, Building2 } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface SharePageProps {
  params: Promise<{
    shareId: string;
  }>;
}

export default async function SharePage({ params }: SharePageProps) {
  const { shareId } = await params;
  const res = await getPublicDocumentByShareId(shareId);

  if (!res.success || !res.document) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 text-center shadow-md">
          <div className="mx-auto h-12 w-12 rounded-full bg-red-50 flex items-center justify-center text-red-600 mb-4">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Document Unavailable</h1>
          <p className="text-sm text-slate-500 mt-2">
            {res.error || "This document share link is invalid, expired, or has been deactivated by the owner."}
          </p>
          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-400">Powered by QuoteFlow</p>
          </div>
        </div>
      </div>
    );
  }

  const doc = res.document;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 flex flex-col gap-6">
      {/* Top logo branding */}
      <div className="w-full max-w-[800px] mx-auto flex items-center justify-between px-1">
        <div className="flex items-center space-x-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm shadow-sm">
            Q
          </div>
          <span className="font-bold text-slate-800 text-sm tracking-tight">QuoteFlow</span>
        </div>
        <span className="text-xs font-semibold text-slate-400">Document Portal</span>
      </div>

      {/* Action Bar */}
      <PublicActions
        documentId={doc.id}
        shareId={doc.shareId}
        documentType={doc.type}
        currentStatus={doc.status}
      />

      {/* Main Document Preview */}
      <main className="flex-1 w-full max-w-[800px] mx-auto flex justify-center">
        <DocumentPreview
          isPublic={true}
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
      </main>

      {/* Footer */}
      <footer className="w-full max-w-[800px] mx-auto text-center py-4 border-t border-slate-200 mt-4 text-xs text-slate-400">
        <p>© {new Date().getFullYear()} {doc.business.name}. All rights reserved.</p>
        <p className="mt-1">Generated via QuoteFlow — Quotation & Invoice Management System</p>
      </footer>
    </div>
  );
}
