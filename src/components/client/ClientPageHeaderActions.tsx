"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit3, Trash2, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteClient } from "@/actions/clients";
import { toast } from "@/lib/use-toast";

interface ClientPageHeaderActionsProps {
  clientId: string;
  clientName: string;
}

export default function ClientPageHeaderActions({ clientId, clientName }: ClientPageHeaderActionsProps) {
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
        router.push("/clients");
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
    <div className="flex items-center gap-2">
      <Link href={`/clients/${clientId}/edit`}>
        <Button variant="outline" size="sm" className="font-semibold border-slate-200 h-9">
          <Edit3 className="h-3.5 w-3.5 mr-1.5 text-slate-500" /> Edit Profile
        </Button>
      </Link>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsConfirmOpen(true)}
        className="font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 h-9"
      >
        <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete Client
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
