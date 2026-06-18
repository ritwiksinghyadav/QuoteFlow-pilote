import { getDocuments } from "@/actions/documents";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/calculations";
import { cn, formatDate } from "@/lib/utils";
import { FileSpreadsheet, Plus, Eye, Share2, Clipboard, ArrowRight } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function QuotationsPage() {
  const res = await getDocuments("QUOTATION");
  const list = res.list || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Quotations</h1>
          <p className="text-sm text-slate-500 font-normal">Generate and manage business estimates for prospects</p>
        </div>
        <Link href="/quotations/new">
          <Button size="sm" className="font-semibold shadow-md">
            <Plus className="h-4 w-4 mr-1.5" /> Create Estimate
          </Button>
        </Link>
      </div>

      <Card className="border-slate-100 shadow-sm rounded-xl overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-500 uppercase text-xs font-bold tracking-wider">
                  <th className="py-3.5 px-6 font-bold">Quotation ID</th>
                  <th className="py-3.5 px-4 font-bold hidden md:table-cell">Company / Issuer</th>
                  <th className="py-3.5 px-4 font-bold">Client / Prospect</th>
                  <th className="py-3.5 px-4 font-bold hidden sm:table-cell">Date Issued</th>
                  <th className="py-3.5 px-4 font-bold text-right">Estimated Amount</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-6 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 italic">
                      <FileSpreadsheet className="h-10 w-10 mx-auto text-slate-300 mb-3" />
                      <p className="font-medium">No estimates generated yet.</p>
                      <p className="text-xs text-slate-400 mt-1">Generate pricing estimates for clients in one click.</p>
                      <Link href="/quotations/new" className="mt-4 inline-block">
                        <Button size="sm" variant="outline">Create Now</Button>
                      </Link>
                    </td>
                  </tr>
                ) : (
                  list.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors duration-200 border-b border-slate-100/50">
                      <td className="py-4 px-6 font-bold text-slate-900 tracking-tight">
                        {doc.number}
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-700 truncate max-w-[150px] hidden md:table-cell">
                        {doc.business?.name}
                      </td>
                      <td className="py-4 px-4 text-slate-600 truncate max-w-[150px]">
                        {doc.client?.name || "—"}
                      </td>
                      <td className="py-4 px-4 text-slate-500 font-medium hidden sm:table-cell">
                        {formatDate(doc.issueDate)}
                      </td>
                      <td className="py-4 px-4 text-right font-extrabold text-slate-900">
                        {formatCurrency(doc.total, doc.currency)}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider border",
                            doc.status === "ACCEPTED" && "bg-teal-50 text-teal-700 border-teal-200/60",
                            doc.status === "REJECTED" && "bg-red-50 text-red-700 border-red-200/60",
                            doc.status === "SENT" && "bg-sky-50 text-sky-700 border-sky-200/60",
                            doc.status === "DRAFT" && "bg-slate-100/70 text-slate-600 border-slate-200/60",
                            doc.status === "CANCELLED" && "bg-gray-100/60 text-gray-500 border-gray-200/50"
                          )}
                        >
                          {doc.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center">
                          <Link href={`/quotations/${doc.id}`}>
                            <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold px-3 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg">
                              View Details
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
  );
}
