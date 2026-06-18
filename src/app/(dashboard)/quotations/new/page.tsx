import { getBusinesses } from "@/actions/businesses";
import { getClients } from "@/actions/clients";
import DocumentBuilder from "@/components/document/DocumentBuilder";
import { AlertCircle, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function NewQuotationPage() {
  const bizRes = await getBusinesses();
  const clientRes = await getClients();

  const businesses = bizRes.list || [];
  const clients = clientRes.list || [];

  if (businesses.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-12 space-y-4">
        <div className="mx-auto h-12 w-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">No Business Profiles Configured</h1>
        <p className="text-sm text-slate-500">
          Please configure at least one business profile before generating quotations.
        </p>
        <Link href="/businesses/new">
          <Button size="sm" className="font-semibold shadow-md">
            <Plus className="h-4 w-4 mr-1.5" /> Add Business
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Quotation</h1>
        <p className="text-sm text-slate-500">Add client pricing estimates and estimates list details</p>
      </div>
      <DocumentBuilder
        mode="create"
        businesses={businesses}
        clients={clients}
        initialData={{ type: "QUOTATION", items: [{ name: "", description: "", quantity: 1, unit: "pcs", unitPrice: 0 }], taxes: [] }}
      />
    </div>
  );
}
