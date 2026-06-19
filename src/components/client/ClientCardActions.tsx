"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteClient } from "@/actions/clients";
import { toast } from "@/lib/use-toast";

interface ClientCardActionsProps {
  clientId: string;
  clientName: string;
}

export default function ClientCardActions({ clientId, clientName }: ClientCardActionsProps) {
  const router = useRouter();
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteClient(clientId);
      if (res.error) {
        toast.error("Failed to delete client", res.error);
      } else {
        toast.success("Client deleted", `Successfully deleted client "${clientName}"`);
        router.refresh();
      }
    } catch (err) {
      toast.error("Error", "An unexpected error occurred while deleting the client");
    } finally {
      setIsDeleting(false);
      setIsConfirmOpen(false);
    }
  };

  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 bg-slate-50/40 rounded-b-xl gap-2 mt-auto">
      <Link href={`/clients/${clientId}`} className="flex-1">
        <Button variant="ghost" size="sm" className="w-full text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 h-8 gap-1.5">
          <Eye className="h-3.5 w-3.5" /> View
        </Button>
      </Link>
      <Link href={`/clients/${clientId}/edit`} className="flex-1">
        <Button variant="ghost" size="sm" className="w-full text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 h-8 gap-1.5">
          <Edit3 className="h-3.5 w-3.5 text-slate-400" /> Edit
        </Button>
      </Link>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsConfirmOpen(true)}
        className="flex-1 text-xs font-semibold text-slate-500 hover:text-red-600 rounded-lg hover:bg-red-50 h-8 gap-1.5"
      >
        <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" /> Delete
      </Button>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Delete Client"
        description={`Are you sure you want to permanently delete "${clientName}"? This action cannot be undone and will affect any quotes or invoices linked to this client.`}
        confirmLabel="Delete"
        variant="destructive"
        loading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
