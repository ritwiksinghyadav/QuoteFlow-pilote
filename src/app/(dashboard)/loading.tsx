function Pulse({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/70 ${className || ""}`} />;
}

export default function DashboardLoading() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <Pulse className="h-7 w-48" />
          <Pulse className="h-4 w-72" />
        </div>
        <Pulse className="h-9 w-36 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-slate-100 bg-white p-6 space-y-3">
            <Pulse className="h-3 w-20" />
            <Pulse className="h-7 w-28" />
            <Pulse className="h-3 w-24" />
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-100 bg-white p-6 space-y-4">
        <Pulse className="h-5 w-44" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Pulse key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
