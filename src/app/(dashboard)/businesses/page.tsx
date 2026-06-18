import { getBusinesses } from "@/actions/businesses";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Plus, Globe, Mail, Phone, MapPin, Eye } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function BusinessesPage() {
  const res = await getBusinesses();
  const list = res.list || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Businesses Profiles</h1>
          <p className="text-sm text-slate-500">Configure your billing details per business profile</p>
        </div>
        <Link href="/businesses/new">
          <Button size="sm" className="font-semibold shadow-md">
            <Plus className="h-4 w-4 mr-1.5" /> Add Business
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.length === 0 ? (
          <div className="col-span-full bg-white border border-dashed border-slate-200 rounded-xl p-12 text-center text-slate-400">
            <Building2 className="h-10 w-10 mx-auto text-slate-300 mb-3" />
            <p className="font-medium">No business profiles created yet.</p>
            <p className="text-xs text-slate-400 mt-1">Create a business profile to start generating billing docs.</p>
            <Link href="/businesses/new" className="mt-4 inline-block">
              <Button size="sm" variant="outline">Create Now</Button>
            </Link>
          </div>
        ) : (
          list.map((biz) => (
            <Card key={biz.id} className="border-slate-100 shadow-sm rounded-xl flex flex-col justify-between hover:shadow-md/5 transition-all">
              <CardHeader className="pb-3 flex flex-row items-start gap-4">
                <div className="h-12 w-12 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  {biz.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={biz.logo}
                      alt={biz.name}
                      className="h-12 w-12 rounded-lg object-contain"
                    />
                  ) : (
                    <Building2 className="h-6 w-6" />
                  )}
                </div>
                <div className="truncate">
                  <CardTitle className="text-base font-bold text-slate-900 truncate">{biz.name}</CardTitle>
                  <CardDescription className="text-xs font-semibold text-indigo-600 mt-0.5">
                    Currency: {biz.currency}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-0 text-xs text-slate-500 border-t border-slate-50 mt-4 px-6 py-4">
                {biz.taxId && (
                  <div className="flex justify-between border-b border-slate-50 pb-1.5">
                    <span className="font-semibold text-slate-400 uppercase text-[9px]">Tax ID</span>
                    <span className="font-medium text-slate-800">{biz.taxId}</span>
                  </div>
                )}
                {biz.email && (
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{biz.email}</span>
                  </div>
                )}
                {biz.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{biz.phone}</span>
                  </div>
                )}
                {biz.address && (
                  <div className="flex items-start gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400 mt-0.5" />
                    <span className="line-clamp-2">{biz.address}, {biz.city}, {biz.state}</span>
                  </div>
                )}
              </CardContent>
              <div className="bg-slate-50/50 px-6 py-3 rounded-b-xl border-t border-slate-100 flex justify-end gap-2">
                <Link href={`/businesses/${biz.id}/edit`}>
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    Edit Settings
                  </Button>
                </Link>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
