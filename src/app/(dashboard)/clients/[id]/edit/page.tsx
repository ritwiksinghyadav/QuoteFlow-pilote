import { getClient } from "@/actions/clients";
import { getBusinesses } from "@/actions/businesses";
import ClientForm from "@/components/client/ClientForm";
import { AlertCircle, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface EditClientPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditClientPage({ params }: EditClientPageProps) {
  const { id } = await params;
  
  const [clientRes, bizRes] = await Promise.all([
    getClient(id),
    getBusinesses(),
  ]);

  if (!clientRes.success || !clientRes.client) {
    redirect("/clients");
  }

  const client = clientRes.client;
  const businesses = bizRes.list || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/clients">
          <Button variant="outline" size="icon" className="h-8 w-8 border-slate-200 rounded-lg">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Client Profile</h1>
          <p className="text-sm text-slate-500">Modify contact and billing details for {client.name}</p>
        </div>
      </div>
      <ClientForm mode="edit" initialData={client} businesses={businesses} />
    </div>
  );
}
