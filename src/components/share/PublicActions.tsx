"use client";

import * as React from "react";
import { updateDocumentStatus } from "@/actions/documents";
import { Button } from "@/components/ui/button";
import { Check, X, Download, Copy, ExternalLink, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/use-toast";

interface PublicActionsProps {
  documentId: string;
  shareId: string;
  documentType: "QUOTATION" | "INVOICE";
  currentStatus: string;
}

export default function PublicActions({
  documentId,
  shareId,
  documentType,
  currentStatus,
}: PublicActionsProps) {
  const [status, setStatus] = React.useState(currentStatus);
  const [loading, setLoading] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const handleStatusChange = async (newStatus: "ACCEPTED" | "REJECTED") => {
    setLoading(newStatus);
    const res = await updateDocumentStatus(documentId, newStatus);
    setLoading(null);
    if (res.success && res.document) {
      setStatus(res.document.status);
      toast.success(newStatus === "ACCEPTED" ? "Quotation accepted" : "Quotation declined");
    } else {
      toast.error("Failed to update quotation response.");
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-[800px] mx-auto bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-slate-600">Status:</span>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-bold uppercase",
            status === "ACCEPTED" && "bg-green-100 text-green-700",
            status === "REJECTED" && "bg-red-100 text-red-700",
            status === "DRAFT" && "bg-slate-100 text-slate-700",
            status === "SENT" && "bg-blue-100 text-blue-700",
            status === "PAID" && "bg-emerald-100 text-emerald-700",
            status === "OVERDUE" && "bg-orange-100 text-orange-700"
          )}
        >
          {status}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
        {/* Accept/Reject Buttons for Client (only if Quotation and in SENT or DRAFT state) */}
        {documentType === "QUOTATION" && (status === "SENT" || status === "DRAFT") && (
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={!!loading}
              onClick={() => handleStatusChange("REJECTED")}
              className="text-sm font-semibold border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 h-9 px-3.5"
            >
              {loading === "REJECTED" ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <X className="h-4 w-4 mr-1" />
              )}
              Decline
            </Button>
            <Button
              size="sm"
              disabled={!!loading}
              onClick={() => handleStatusChange("ACCEPTED")}
              className="text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white h-9 px-3.5"
            >
              {loading === "ACCEPTED" ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Check className="h-4 w-4 mr-1" />
              )}
              Accept Quotation
            </Button>
          </>
        )}

        <Button
          size="sm"
          variant="outline"
          onClick={handleCopyLink}
          className="text-sm font-medium h-9 px-3"
        >
          <Copy className="h-4 w-4 mr-1 text-slate-500" />
          {copied ? "Copied Link" : "Copy Link"}
        </Button>

        <a href={`/api/documents/${documentId}/pdf`} download>
          <Button size="sm" className="text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white h-9 px-3.5">
            <Download className="h-4 w-4 mr-1" />
            Download PDF
          </Button>
        </a>
      </div>
    </div>
  );
}
