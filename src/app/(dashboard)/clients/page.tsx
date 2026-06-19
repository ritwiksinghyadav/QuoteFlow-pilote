import { getClients } from "@/actions/clients";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Plus, Mail, Phone, MapPin, Building } from "lucide-react";
import Link from "next/link";
import ClientCardActions from "@/components/client/ClientCardActions";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const res = await getClients();
  const list = res.list || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Clients Directory</h1>
          <p className="text-sm text-slate-500">Manage billing information for all your clients</p>
        </div>
        <Link href="/clients/new">
          <Button size="sm" className="font-semibold shadow-md">
            <Plus className="h-4 w-4 mr-1.5" /> Add Client
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.length === 0 ? (
          <div className="col-span-full bg-white border border-dashed border-slate-200 rounded-xl p-12 text-center text-slate-400">
            <Users className="h-10 w-10 mx-auto text-slate-300 mb-3" />
            <p className="font-medium">No clients found.</p>
            <p className="text-xs text-slate-400 mt-1">Add clients to associate them with invoices and quotations.</p>
            <Link href="/clients/new" className="mt-4 inline-block">
              <Button size="sm" variant="outline">Create Client</Button>
            </Link>
          </div>
        ) : (
          list.map((client) => (
            <Card key={client.id} className="border-slate-100 shadow-sm rounded-xl flex flex-col justify-between hover:shadow-md/5 transition-all overflow-hidden">
              <div>
                <CardHeader className="pb-3 flex flex-row items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center shrink-0">
                    <Users className="h-5 w-5" />
                  </div>
                  <div className="truncate">
                    <CardTitle className="text-sm font-bold text-slate-900 truncate">{client.name}</CardTitle>
                    <CardDescription className="text-xs font-semibold text-slate-400 flex items-center gap-1 mt-0.5">
                      <Building className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{client.business?.name}</span>
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5 pt-0 text-xs text-slate-500 border-t border-slate-50 mt-4 px-6 py-4">
                  {client.taxId && (
                    <div className="flex justify-between border-b border-slate-50 pb-1">
                      <span className="font-semibold text-slate-400 uppercase text-[9px]">Tax ID</span>
                      <span className="font-medium text-slate-800">{client.taxId}</span>
                    </div>
                  )}
                  {client.email && (
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{client.email}</span>
                    </div>
                  )}
                  {client.phone && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {client.address && (
                    <div className="flex items-start gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400 mt-0.5" />
                      <span className="line-clamp-2">{client.address}, {client.city}, {client.state}</span>
                    </div>
                  )}
                </CardContent>
              </div>
              <ClientCardActions clientId={client.id} clientName={client.name} />
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
