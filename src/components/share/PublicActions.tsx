"use client";

import * as React from "react";
import { updateDocumentStatus } from "@/actions/documents";
import { Button } from "@/components/ui/button";
import { Check, X, Download, Copy, Loader2, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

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
  const [isDeclineOpen, setIsDeclineOpen] = React.useState(false);
  const [rejectionNote, setRejectionNote] = React.useState("");

  const handleAccept = async () => {
    setLoading("ACCEPTED");
    const res = await updateDocumentStatus(documentId, "ACCEPTED");
    setLoading(null);
    if (res.success && res.document) {
      setStatus(res.document.status);
    } else {
      alert(res.error || "Failed to accept quotation");
    }
  };

  const handleDecline = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading("REJECTED");
    const res = await updateDocumentStatus(documentId, "REJECTED", rejectionNote);
    setLoading(null);
    if (res.success && res.document) {
      setStatus(res.document.status);
      setIsDeclineOpen(false);
    } else {
      alert(res.error || "Failed to decline quotation");
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full max-w-[800px] mx-auto bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">Status:</span>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-bold uppercase",
            status === "ACCEPTED" && "bg-green-100 text-green-700",
            status === "REJECTED" && "bg-red-100 text-red-700",
            status === "DRAFT" && "bg-slate-100 text-slate-700",
            status === "UNPAID" && "bg-orange-100 text-orange-700",
            status === "PAID" && "bg-emerald-100 text-emerald-700"
          )}
        >
          {status}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
        {/* Accept/Decline Buttons for Client (only if Quotation and in DRAFT state) */}
        {documentType === "QUOTATION" && status === "DRAFT" && (
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={!!loading}
              onClick={() => setIsDeclineOpen(true)}
              className="text-xs font-semibold border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 h-9"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Decline
            </Button>
            <Button
              size="sm"
              disabled={!!loading}
              onClick={handleAccept}
              className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white h-9"
            >
              {loading === "ACCEPTED" ? (
                <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5 mr-1" />
              )}
              Accept Quotation
            </Button>
          </>
        )}

        <Button
          size="sm"
          variant="outline"
          onClick={handleCopyLink}
          className="text-xs font-medium h-9"
        >
          <Copy className="h-3.5 w-3.5 mr-1 text-slate-500" />
          {copied ? "Copied Link" : "Copy Link"}
        </Button>

        <a href={`/api/documents/${documentId}/pdf`} download>
          <Button size="sm" className="text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white h-9">
            <Download className="h-3.5 w-3.5 mr-1" />
            Download PDF
          </Button>
        </a>
      </div>

      {/* Decline Reason Modal */}
      <Dialog open={isDeclineOpen} onOpenChange={setIsDeclineOpen}>
        <DialogContent onClose={() => setIsDeclineOpen(false)} className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <MessageSquare className="h-5 w-5 text-red-500" />
              Decline Quotation
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Please let the owner know why you are declining this estimate.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleDecline} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                Reason / Note
              </label>
              <textarea
                value={rejectionNote}
                onChange={(e) => setRejectionNote(e.target.value)}
                placeholder="e.g. Price is too high, timeline doesn't fit..."
                rows={3}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDeclineOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading === "REJECTED"} className="text-xs font-bold bg-red-600 hover:bg-red-500 text-white">
                {loading === "REJECTED" ? "Declining..." : "Decline Quotation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
