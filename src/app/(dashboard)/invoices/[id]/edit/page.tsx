import { getDocument } from "@/actions/documents";
import { getBusinesses } from "@/actions/businesses";
import { getClients } from "@/actions/clients";
import DocumentBuilder from "@/components/document/DocumentBuilder";
import { AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface EditInvoicePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditInvoicePage({ params }: EditInvoicePageProps) {
  const { id } = await params;
  const docRes = await getDocument(id);
  const bizRes = await getBusinesses();
  const clientRes = await getClients();

  if (!docRes.success || !docRes.document) {
    return (
      <div className="max-w-md mx-auto text-center py-12 space-y-4">
        <div className="mx-auto h-12 w-12 rounded-full bg-red-50 flex items-center justify-center text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">Invoice Not Found</h1>
        <p className="text-sm text-slate-500">
          The requested billing document does not exist or you do not have permission to edit it.
        </p>
        <Link href="/invoices">
          <Button variant="outline" size="sm">Back to Invoices</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-2">
        <Link href={`/invoices/${id}`}>
          <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold px-2 text-slate-500 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to Invoice
          </Button>
        </Link>
      </div>

      <DocumentBuilder
        mode="edit"
        initialData={docRes.document}
        businesses={bizRes.list || []}
        clients={clientRes.list || []}
      />
    </div>
  );
}
