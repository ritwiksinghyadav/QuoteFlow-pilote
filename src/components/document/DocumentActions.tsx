"use client";

import * as React from "react";
import { updateDocumentStatus, toggleShareEnabled, convertQuotationToInvoice, deleteDocument } from "@/actions/documents";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import Link from "next/link";
import {
  Download,
  Copy,
  Trash2,
  RefreshCw,
  Edit3,
  ExternalLink,
  Loader2,
  AlertCircle,
  Share2,
  MessageSquare,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface DocumentActionsProps {
  documentId: string;
  shareId: string;
  shareEnabled: boolean;
  documentType: "QUOTATION" | "INVOICE";
  status: string;
  rejectionNote?: string | null;
  convertedToId?: string | null;
  convertedFromId?: string | null;
}

export default function DocumentActions({
  documentId,
  shareId,
  shareEnabled: initialShareEnabled,
  documentType,
  status: initialStatus,
  rejectionNote,
  convertedToId,
  convertedFromId,
}: DocumentActionsProps) {
  const router = useRouter();
  const [status, setStatus] = React.useState(initialStatus);
  const [shareEnabled, setShareEnabled] = React.useState(initialShareEnabled);
  const [loading, setLoading] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/share/${shareId}` : "";

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as any;
    setLoading("status");
    const res = await updateDocumentStatus(documentId, newStatus);
    setLoading(null);
    if (res.success && res.document) {
      setStatus(res.document.status);
    } else {
      alert(res.error || "Failed to update status");
    }
  };

  const handleToggleShare = async (checked: boolean) => {
    setLoading("share");
    const res = await toggleShareEnabled(documentId, checked);
    setLoading(null);
    if (res.success && res.document) {
      setShareEnabled(res.document.shareEnabled);
    } else {
      alert(res.error || "Failed to toggle sharing settings");
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConvert = async () => {
    if (!confirm("Are you sure you want to convert this quotation into an active invoice?")) return;
    setLoading("convert");
    const res = await convertQuotationToInvoice(documentId);
    setLoading(null);
    if (res.success && res.invoice) {
      router.push(`/invoices/${res.invoice.id}`);
    } else {
      alert(res.error || "Failed to convert quotation");
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to permanently delete this document?")) return;
    setLoading("delete");
    const res = await deleteDocument(documentId);
    setLoading(null);
    if (res.success) {
      router.push(documentType === "INVOICE" ? "/invoices" : "/quotations");
    } else {
      alert(res.error || "Failed to delete document");
    }
  };

  return (
    <div className="w-full bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-5">
      {/* Top action row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Status manager (Only owner updates here) */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status:</span>
          <Select
            value={status}
            onChange={handleStatusChange}
            disabled={loading === "status"}
            className="w-[140px] h-9 text-xs font-semibold"
          >
            {documentType === "QUOTATION" ? (
              <>
                <option value="DRAFT">Draft</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="REJECTED">Rejected</option>
              </>
            ) : (
              <>
                <option value="DRAFT">Draft</option>
                <option value="UNPAID">Unpaid</option>
                <option value="PAID">Paid</option>
              </>
            )}
          </Select>
        </div>

        {/* Action Triggers */}
        <div className="flex flex-wrap items-center gap-2">
          {documentType === "QUOTATION" && !convertedToId && (
            <Button
              size="sm"
              onClick={handleConvert}
              disabled={!!loading}
              className="text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm h-9"
            >
              {loading === "convert" ? (
                <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5 mr-1" />
              )}
              Convert to Invoice
            </Button>
          )}

          <a href={`/api/documents/${documentId}/pdf`} download>
            <Button size="sm" variant="outline" className="text-xs font-bold border-slate-200 h-9">
              <Download className="h-3.5 w-3.5 mr-1" /> Download PDF
            </Button>
          </a>

          <Link href={documentType === "INVOICE" ? `/invoices/${documentId}/edit` : `/quotations/${documentId}/edit`}>
            <Button size="sm" variant="outline" className="text-xs font-bold border-slate-200 h-9">
              <Edit3 className="h-3.5 w-3.5 mr-1 text-slate-500" /> Edit
            </Button>
          </Link>

          <Button
            size="sm"
            variant="ghost"
            onClick={handleDelete}
            disabled={!!loading}
            className="text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 h-9"
          >
            {loading === "delete" ? (
              <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5 mr-1" />
            )}
            Delete
          </Button>
        </div>
      </div>

      {/* Sharing and Public Links management */}
      <div className="border-t border-slate-50 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Share2 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Public Portal Link Sharing</p>
            <p className="text-[10px] text-slate-400">Allow client access to live updates</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border-r border-slate-100 pr-4">
            <span className="text-xs font-medium text-slate-500">Enable Share:</span>
            <input
              type="checkbox"
              checked={shareEnabled}
              onChange={(e) => handleToggleShare(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer"
            />
          </div>

          {shareEnabled && (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyLink}
                className="text-xs font-medium border-slate-200 h-8 px-2.5"
              >
                {copied ? "Copied" : "Copy Link"}
              </Button>
              <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                <Button size="sm" variant="ghost" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 h-8 px-2">
                  View Portal <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Rejection Note details */}
      {status === "REJECTED" && rejectionNote && (
        <div className="flex items-start gap-2.5 bg-red-50/50 p-4 rounded-lg border border-red-100 text-xs text-red-700">
          <MessageSquare className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Client Rejection Note:</p>
            <p className="mt-1 font-medium italic">"{rejectionNote}"</p>
          </div>
        </div>
      )}

      {/* Link notifications */}
      {convertedToId && (
        <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-600">
          <AlertCircle className="h-4 w-4 text-indigo-600 shrink-0" />
          <span>
            This estimate was converted into Invoice{" "}
            <Link href={`/invoices/${convertedToId}`} className="font-bold text-indigo-600 hover:underline">
              View Invoice
            </Link>
          </span>
        </div>
      )}

      {convertedFromId && (
        <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-600">
          <AlertCircle className="h-4 w-4 text-indigo-600 shrink-0" />
          <span>
            This invoice was generated from Quotation{" "}
            <Link href={`/quotations/${convertedFromId}`} className="font-bold text-indigo-600 hover:underline">
              View Quotation
            </Link>
          </span>
        </div>
      )}
    </div>
  );
}
