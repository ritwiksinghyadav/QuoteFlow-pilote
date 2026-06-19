import { getClient } from "@/actions/clients";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  ChevronLeft,
  Mail,
  Phone,
  MapPin,
  Building,
  FileText,
  Clock,
  ArrowRight,
  TrendingUp,
  Eye,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { formatCurrency } from "@/lib/calculations";
import { cn, formatDate } from "@/lib/utils";
import ClientPageHeaderActions from "@/components/client/ClientPageHeaderActions";

export const dynamic = "force-dynamic";

interface ClientDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const { id } = await params;
  const res = await getClient(id);

  if (!res.success || !res.client) {
    redirect("/clients");
  }

  const client = res.client;
  const businessName = client.business?.name || "Associated Business";
  const currency = client.business?.currency || "INR";
  const documents = client.documents || [];

  // Filter documents
  const invoices = documents.filter((d) => d.type === "INVOICE");
  const quotations = documents.filter((d) => d.type === "QUOTATION");

  const totalBilled = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const paidInvoices = invoices.filter((inv) => inv.status === "PAID" || inv.isPaid);
  const totalPaid = paidInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalOutstanding = totalBilled - totalPaid;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Back button and page header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <Link href="/clients">
            <Button variant="outline" size="icon" className="h-8 w-8 border-slate-200 rounded-lg">
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{client.name}</h1>
            <p className="text-sm text-slate-500 flex items-center gap-1 mt-0.5">
              <Building className="h-3.5 w-3.5 shrink-0" />
              <span>{businessName}</span>
            </p>
          </div>
        </div>
        <ClientPageHeaderActions clientId={client.id} clientName={client.name} />
      </div>

      {/* Analytics stats row for this client */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="border-slate-100 shadow-sm rounded-2xl bg-white hover:scale-[1.01] hover:shadow-md transition-all duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Invoiced
            </CardDescription>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <FileText className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(totalBilled, currency)}
            </div>
            <p className="text-xs text-slate-400 font-semibold mt-1">
              From {invoices.length} invoices
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-100 shadow-sm rounded-2xl bg-white hover:scale-[1.01] hover:shadow-md transition-all duration-200 border-l-emerald-200 border-l-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Paid
            </CardDescription>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(totalPaid, currency)}
            </div>
            <p className="text-xs text-emerald-600 font-semibold mt-1">
              {paidInvoices.length} paid invoices
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-100 shadow-sm rounded-2xl bg-white hover:scale-[1.01] hover:shadow-md transition-all duration-200 border-l-orange-200 border-l-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Outstanding Amount
            </CardDescription>
            <div className="h-8 w-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(totalOutstanding, currency)}
            </div>
            <p className="text-xs text-orange-600 font-semibold mt-1">
              Unpaid balances
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Client Details */}
        <div className="space-y-6">
          <Card className="border-slate-100 shadow-sm rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Client Profile</CardTitle>
              <CardDescription className="text-xs">Billing and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-slate-600">
              <div className="space-y-1">
                <span className="font-bold text-[9px] uppercase tracking-wider text-slate-400 block">Company / Name</span>
                <span className="font-semibold text-slate-900 text-sm">{client.name}</span>
              </div>

              {client.taxId && (
                <div className="space-y-1 border-t border-slate-50 pt-3">
                  <span className="font-bold text-[9px] uppercase tracking-wider text-slate-400 block">Tax / VAT ID</span>
                  <span className="font-semibold text-slate-900">{client.taxId}</span>
                </div>
              )}

              {client.email && (
                <div className="space-y-1 border-t border-slate-50 pt-3">
                  <span className="font-bold text-[9px] uppercase tracking-wider text-slate-400 block">Email Address</span>
                  <a href={`mailto:${client.email}`} className="text-indigo-600 font-semibold hover:underline flex items-center gap-1.5 mt-0.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{client.email}</span>
                  </a>
                </div>
              )}

              {client.phone && (
                <div className="space-y-1 border-t border-slate-50 pt-3">
                  <span className="font-bold text-[9px] uppercase tracking-wider text-slate-400 block">Phone Number</span>
                  <div className="flex items-center gap-1.5 text-slate-800 font-semibold mt-0.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{client.phone}</span>
                  </div>
                </div>
              )}

              {client.address && (
                <div className="space-y-1 border-t border-slate-50 pt-3">
                  <span className="font-bold text-[9px] uppercase tracking-wider text-slate-400 block">Billing Address</span>
                  <div className="flex items-start gap-1.5 text-slate-700 mt-0.5 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      {client.address}
                      {(client.city || client.state || client.postalCode || client.country) && <br />}
                      {[client.city, client.state, client.postalCode].filter(Boolean).join(", ")}
                      {client.country && <span className="block mt-0.5 text-slate-500 font-normal">{client.country}</span>}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {client.notes && (
            <Card className="border-slate-100 shadow-sm rounded-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold">Internal Notes</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-slate-500 leading-relaxed italic">
                "{client.notes}"
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Billing History & Documents */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-100 shadow-sm rounded-xl">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">Document History</CardTitle>
                <CardDescription className="text-xs">Recent invoices and quotations for this client</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-0 border-t border-slate-100">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-500 uppercase text-xs font-bold tracking-wider">
                      <th className="py-3 px-5 font-bold">Doc Number</th>
                      <th className="py-3 px-4 font-bold">Type</th>
                      <th className="py-3 px-4 font-bold">Issue Date</th>
                      <th className="py-3 px-4 font-bold text-right">Amount</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-5 font-bold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {documents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                          No invoices or quotations created for this client.
                        </td>
                      </tr>
                    ) : (
                      documents.map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors duration-200 border-b border-slate-100/50">
                          <td className="py-4 px-5 font-bold text-slate-900 tracking-tight">
                            {doc.number}
                          </td>
                          <td className="py-4 px-4">
                            <span className={cn(
                              "rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase border",
                              doc.type === "INVOICE"
                                ? "bg-indigo-50/50 text-indigo-700 border-indigo-100/60"
                                : "bg-amber-50/40 text-amber-700 border-amber-100/60"
                            )}>
                              {doc.type}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-slate-500 font-medium">
                            {formatDate(doc.issueDate)}
                          </td>
                          <td className="py-4 px-4 text-right font-extrabold text-slate-900">
                            {formatCurrency(doc.total, currency)}
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider border",
                                doc.status === "PAID" && "bg-emerald-50 text-emerald-700 border-emerald-200/60",
                                doc.status === "UNPAID" && "bg-orange-50 text-orange-700 border-orange-200/60",
                                doc.status === "DRAFT" && "bg-slate-100/70 text-slate-600 border-slate-200/60",
                                doc.status === "ACCEPTED" && "bg-teal-50 text-teal-700 border-teal-200/60",
                                doc.status === "REJECTED" && "bg-red-50 text-red-700 border-red-200/60"
                              )}
                            >
                              {doc.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-center">
                            <div className="flex items-center justify-center">
                              <Link href={doc.type === "INVOICE" ? `/invoices/${doc.id}` : `/quotations/${doc.id}`}>
                                <Button variant="ghost" size="sm" className="h-7 text-xs font-semibold px-2.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg flex items-center gap-1">
                                  <Eye className="h-3.5 w-3.5 text-slate-400" /> View
                                </Button>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
