import { getBusinesses } from "@/actions/businesses";
import ClientForm from "@/components/client/ClientForm";
import { AlertCircle, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function NewClientPage() {
  const bizRes = await getBusinesses();
  const businesses = bizRes.list || [];

  if (businesses.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-12 space-y-4">
        <div className="mx-auto h-12 w-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">No Business Profiles Configured</h1>
        <p className="text-sm text-slate-500">
          Please configure at least one business profile before adding client contacts.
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
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Client Profile</h1>
        <p className="text-sm text-slate-500">Add contact details for invoices and billing</p>
      </div>
      <ClientForm mode="create" businesses={businesses} />
    </div>
  );
}
