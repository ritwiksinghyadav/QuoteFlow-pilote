import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/calculations";
import { cn, formatDate } from "@/lib/utils";
import {
  DollarSign,
  FileText,
  FileCheck,
  Clock,
  Plus,
  ArrowRight,
  TrendingUp,
  Briefcase,
  AlertCircle,
  Link as LinkIcon,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session?.user?.id!;

  // Fetch businesses first
  const businesses = await prisma.business.findMany({
    where: { userId },
    select: { id: true, name: true, currency: true },
  });

  if (businesses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 space-y-6">
        <div className="h-16 w-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
          <Briefcase className="h-8 w-8 animate-bounce" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Get Started with QuoteFlow</h1>
          <p className="text-slate-500 max-w-md mt-2">
            Create your first business profile to start generating quotations and managing invoices.
          </p>
        </div>
        <Link href="/businesses/new">
          <Button size="lg" className="font-semibold shadow-md">
            <Plus className="h-4 w-4 mr-2" /> Add Your Business
          </Button>
        </Link>
      </div>
    );
  }

  // Fetch all documents for user's businesses
  const businessIds = businesses.map((b) => b.id);
  const documents = await prisma.document.findMany({
    where: { businessId: { in: businessIds } },
    include: {
      client: { select: { name: true } },
      business: { select: { name: true, currency: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Calculations
  const invoices = documents.filter((d) => d.type === "INVOICE");
  const quotations = documents.filter((d) => d.type === "QUOTATION");

  const totalSales = invoices
    .filter((inv) => inv.status === "PAID" || inv.isPaid)
    .reduce((sum, inv) => sum + inv.total, 0);

  const pendingAmount = invoices
    .filter((inv) => inv.status !== "PAID" && !inv.isPaid && inv.status !== "CANCELLED")
    .reduce((sum, inv) => sum + inv.total, 0);

  const acceptedQuotations = quotations.filter((q) => q.status === "ACCEPTED").length;
  const totalQuotations = quotations.length;
  const quoteAcceptanceRate =
    totalQuotations > 0 ? Math.round((acceptedQuotations / totalQuotations) * 100) : 0;

  const currencySymbol = businesses[0]?.currency === "INR" ? "₹" : "$";
  const recentDocs = documents.slice(0, 5);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Welcome & quick triggers */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-slate-500">
            Realtime performance across {businesses.length} active business profiles
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/quotations/new">
            <Button variant="outline" size="sm" className="font-semibold border-slate-200">
              <Plus className="h-4 w-4 mr-1.5" /> New Quotation
            </Button>
          </Link>
          <Link href="/invoices/new">
            <Button size="sm" className="font-semibold shadow-md">
              <Plus className="h-4 w-4 mr-1.5" /> New Invoice
            </Button>
          </Link>
        </div>
      </div>      {/* Analytics Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="border-slate-100/70 shadow-sm rounded-2xl bg-white/90 hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-100 transition-all duration-300 cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Revenue
            </CardDescription>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <DollarSign className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(totalSales, businesses[0]?.currency)}
            </div>
            <p className="text-xs text-emerald-600 font-semibold flex items-center gap-0.5 mt-1">
              <TrendingUp className="h-3.5 w-3.5" /> Received Payments
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-100/70 shadow-sm rounded-2xl bg-white/90 hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-md hover:border-orange-100 transition-all duration-300 cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pending Sales
            </CardDescription>
            <div className="h-8 w-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(pendingAmount, businesses[0]?.currency)}
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-1">Unpaid / Sent Invoices</p>
          </CardContent>
        </Card>

        <Card className="border-slate-100/70 shadow-sm rounded-2xl bg-white/90 hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-100 transition-all duration-300 cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Quotes Accepted
            </CardDescription>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <FileCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {quoteAcceptanceRate}%
            </div>
            <p className="text-xs text-indigo-600 font-semibold mt-1">
              {acceptedQuotations} / {totalQuotations} Quotations
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-100/70 shadow-sm rounded-2xl bg-white/90 hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-md hover:border-slate-200 transition-all duration-300 cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Documents
            </CardDescription>
            <div className="h-8 w-8 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center shrink-0">
              <FileText className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {documents.length}
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-1">
              {invoices.length} Invoices, {quotations.length} Quotations
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Recent Documents & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Documents Table */}
        <Card className="lg:col-span-2 border-slate-100 shadow-sm rounded-xl">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">Recent Invoices & Quotations</CardTitle>
              <CardDescription className="text-xs">Latest Billing and Quotes Activity</CardDescription>
            </div>
            <Link
              href="/invoices"
              className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-0.5"
            >
              All Invoices <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0 border-t border-slate-100">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-500 uppercase text-xs font-bold tracking-wider">
                    <th className="py-3 px-5 font-bold">Doc Number</th>
                    <th className="py-3 px-4 font-bold">Client</th>
                    <th className="py-3 px-4 font-bold hidden sm:table-cell">Type</th>
                    <th className="py-3 px-4 font-bold text-right">Amount</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-5 font-bold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentDocs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                        No invoices or quotations created yet.
                      </td>
                    </tr>
                  ) : (
                    recentDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors duration-200 border-b border-slate-100/50">
                        <td className="py-4 px-5 font-bold text-slate-900 tracking-tight">
                          {doc.number}
                        </td>
                        <td className="py-4 px-4 font-semibold text-slate-700 truncate max-w-[140px]">
                          {doc.client?.name || "—"}
                        </td>
                        <td className="py-4 px-4 hidden sm:table-cell">
                          <span className={cn(
                            "rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase border",
                            doc.type === "INVOICE"
                              ? "bg-indigo-50/50 text-indigo-700 border-indigo-100/60"
                              : "bg-amber-50/40 text-amber-700 border-amber-100/60"
                          )}>
                            {doc.type}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right font-extrabold text-slate-900">
                          {formatCurrency(doc.total, doc.business.currency)}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider border",
                              doc.status === "PAID" && "bg-emerald-50 text-emerald-700 border-emerald-200/60",
                              doc.status === "OVERDUE" && "bg-rose-50 text-rose-700 border-rose-200/60",
                              doc.status === "SENT" && "bg-sky-50 text-sky-700 border-sky-200/60",
                              doc.status === "DRAFT" && "bg-slate-100/70 text-slate-600 border-slate-200/60",
                              doc.status === "ACCEPTED" && "bg-teal-50 text-teal-700 border-teal-200/60",
                              doc.status === "REJECTED" && "bg-red-50 text-red-700 border-red-200/60",
                              doc.status === "CANCELLED" && "bg-gray-100/60 text-gray-500 border-gray-200/50"
                            )}
                          >
                            {doc.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-center">
                          <div className="flex items-center justify-center">
                            <Link href={doc.type === "INVOICE" ? `/invoices/${doc.id}` : `/quotations/${doc.id}`}>
                              <Button variant="ghost" size="sm" className="h-7 text-xs font-semibold px-3 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg">
                                View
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

        {/* Quick Help & Sharing Panel */}
        <div className="space-y-6">
          <Card className="border-slate-100 shadow-sm rounded-xl bg-gradient-to-br from-indigo-50/50 via-white to-violet-50/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-1.5 text-slate-800">
                <LinkIcon className="h-4 w-4 text-indigo-600" />
                Live Portals & Sharing
              </CardTitle>
              <CardDescription className="text-xs">How sharing works in QuoteFlow</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs text-slate-600 leading-relaxed">
              <p>
                Every Quotation and Invoice has a unique, secure, and revocable public share link.
              </p>
              <ol className="list-decimal pl-4 space-y-1.5 text-[11px] text-slate-500">
                <li>Create and save a document.</li>
                <li>Go to the detail page and copy the Share Link.</li>
                <li>Your client can view it live and accept/decline quotations in one click!</li>
              </ol>
            </CardContent>
          </Card>

          <Card className="border-slate-100 shadow-sm rounded-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-1.5 text-slate-800">
                <AlertCircle className="h-4 w-4 text-indigo-600" />
                Multi-tax Setup
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 leading-relaxed">
              <p>
                When creating documents, you can select regional presets like **CGST + SGST (18%)** or configure custom lines. Taxes are calculated dynamically on the taxable base (Subtotal - Discount).
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
