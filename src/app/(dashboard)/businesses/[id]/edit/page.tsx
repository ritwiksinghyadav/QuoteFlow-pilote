import { getBusiness } from "@/actions/businesses";
import BusinessForm from "@/components/business/BusinessForm";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface EditBusinessPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditBusinessPage({ params }: EditBusinessPageProps) {
  const { id } = await params;
  const res = await getBusiness(id);

  if (!res.success || !res.business) {
    return (
      <div className="max-w-md mx-auto text-center py-12 space-y-4">
        <div className="mx-auto h-12 w-12 rounded-full bg-red-50 flex items-center justify-center text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-slate-900">Business Profile Not Found</h1>
        <p className="text-sm text-slate-500">
          The requested profile does not exist or you do not have permission to edit it.
        </p>
        <Link href="/businesses">
          <Button variant="outline" size="sm">Back to Businesses</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Business Profile</h1>
        <p className="text-sm text-slate-500">Update company billing defaults and TAX configurations</p>
      </div>
      <BusinessForm mode="edit" initialData={res.business} />
    </div>
  );
}
