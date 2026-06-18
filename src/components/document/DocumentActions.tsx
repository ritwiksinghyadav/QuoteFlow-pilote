"use client";

import * as React from "react";
import { updateDocumentStatus, toggleShareEnabled, convertQuotationToInvoice, deleteDocument } from "@/actions/documents";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/lib/use-toast";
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
} from "lucide-react";
import { useRouter } from "next/navigation";

interface DocumentActionsProps {
  documentId: string;
  shareId: string;
  shareEnabled: boolean;
  documentType: "QUOTATION" | "INVOICE";
  status: string;
  convertedToId?: string | null;
  convertedFromId?: string | null;
}

export default function DocumentActions({
  documentId,
  shareId,
  shareEnabled: initialShareEnabled,
  documentType,
  status: initialStatus,
  convertedToId,
  convertedFromId,
}: DocumentActionsProps) {
  const router = useRouter();
  const [status, setStatus] = React.useState(initialStatus);
  const [shareEnabled, setShareEnabled] = React.useState(initialShareEnabled);
  const [loading, setLoading] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [convertOpen, setConvertOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/share/${shareId}` : "";

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as any;
    setLoading("status");
    const res = await updateDocumentStatus(documentId, newStatus);
    setLoading(null);
    if (res.success && res.document) {
      setStatus(res.document.status);
      toast.success("Status updated");
    } else {
      toast.error("Failed to update status", res.error);
    }
  };

  const handleToggleShare = async (checked: boolean) => {
    setLoading("share");
    const res = await toggleShareEnabled(documentId, checked);
    setLoading(null);
    if (res.success && res.document) {
      setShareEnabled(res.document.shareEnabled);
      toast.success(checked ? "Public sharing enabled" : "Public sharing disabled");
    } else {
      toast.error("Failed to toggle sharing settings", res.error);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConvert = async () => {
    setLoading("convert");
    const res = await convertQuotationToInvoice(documentId);
    setLoading(null);
    setConvertOpen(false);
    if (res.success && res.invoice) {
      toast.success("Converted to invoice");
      router.push(`/invoices/${res.invoice.id}`);
    } else {
      toast.error("Failed to convert quotation", res.error);
    }
  };

  const handleDelete = async () => {
    setLoading("delete");
    const res = await deleteDocument(documentId);
    setLoading(null);
    setDeleteOpen(false);
    if (res.success) {
      toast.success("Document deleted");
      router.push(documentType === "INVOICE" ? "/invoices" : "/quotations");
    } else {
      toast.error("Failed to delete document", res.error);
    }
  };

  return (
    <>
    <div className="w-full bg-white border border-slate-100 rounded-xl p-5 shadow-sm space-y-5">
      {/* Top action row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Status manager */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-600">Status:</span>
          <Select
            value={status}
            onChange={handleStatusChange}
            disabled={loading === "status"}
            className="w-[140px] h-9 text-sm font-semibold"
          >
            {documentType === "QUOTATION" ? (
              <>
                <option value="DRAFT">Draft</option>
                <option value="SENT">Sent</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="REJECTED">Rejected</option>
                <option value="CANCELLED">Cancelled</option>
              </>
            ) : (
              <>
                <option value="DRAFT">Draft</option>
                <option value="SENT">Sent</option>
                <option value="PAID">Paid</option>
                <option value="OVERDUE">Overdue</option>
                <option value="CANCELLED">Cancelled</option>
              </>
            )}
          </Select>
        </div>

        {/* Action Triggers */}
        <div className="flex flex-wrap items-center gap-2">
          {documentType === "QUOTATION" && !convertedToId && (
            <Button
              size="sm"
              onClick={() => setConvertOpen(true)}
              disabled={!!loading}
              className="text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm h-9 px-3.5"
            >
              {loading === "convert" ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-1" />
              )}
              Convert to Invoice
            </Button>
          )}

          <a href={`/api/documents/${documentId}/pdf`} download>
            <Button size="sm" variant="outline" className="text-sm font-bold border-slate-200 h-9 px-3.5">
              <Download className="h-4 w-4 mr-1" /> Download PDF
            </Button>
          </a>

          <Link href={documentType === "INVOICE" ? `/invoices/${documentId}/edit` : `/quotations/${documentId}/edit`}>
            <Button size="sm" variant="outline" className="text-sm font-bold border-slate-200 h-9 px-3.5">
              <Edit3 className="h-4 w-4 mr-1 text-slate-500" /> Edit
            </Button>
          </Link>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDeleteOpen(true)}
            disabled={!!loading}
            className="text-sm font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 h-9 px-3.5"
          >
            {loading === "delete" ? (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4 mr-1" />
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
            <p className="text-sm font-bold text-slate-800">Public Portal Link Sharing</p>
            <p className="text-xs text-slate-500 mt-0.5">Allow client access to live updates</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5 border-slate-100 pr-2 sm:border-r sm:pr-4">
            <span className="text-sm font-semibold text-slate-600">Enable Share:</span>
            <Switch
              checked={shareEnabled}
              disabled={loading === "share"}
              onCheckedChange={handleToggleShare}
            />
          </div>

          {shareEnabled && (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyLink}
                className="text-sm font-medium border-slate-200 h-9 px-3"
              >
                {copied ? "Copied" : "Copy Link"}
              </Button>
              <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                <Button size="sm" variant="ghost" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 h-9 px-2">
                  View Portal <ExternalLink className="h-3.5 w-3.5 ml-1" />
                </Button>
              </a>
            </div>
          )}
        </div>
      </div>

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

    <ConfirmDialog
      open={convertOpen}
      onOpenChange={setConvertOpen}
      title="Convert to Invoice"
      description="This will create a new invoice with the same line items, taxes, and totals, and mark this quotation as accepted."
      confirmLabel="Convert"
      loading={loading === "convert"}
      onConfirm={handleConvert}
    />

    <ConfirmDialog
      open={deleteOpen}
      onOpenChange={setDeleteOpen}
      title="Delete this document?"
      description="This will permanently delete the document and its line items. This action cannot be undone."
      confirmLabel="Delete"
      variant="destructive"
      loading={loading === "delete"}
      onConfirm={handleDelete}
    />
    </>
  );
}
