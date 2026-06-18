import BusinessForm from "@/components/business/BusinessForm";

export default function NewBusinessPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add Business Profile</h1>
        <p className="text-sm text-slate-500">Create a new company profile for invoicing</p>
      </div>
      <BusinessForm mode="create" />
    </div>
  );
}
