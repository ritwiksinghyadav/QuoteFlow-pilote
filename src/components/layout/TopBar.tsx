import { auth } from "@/lib/auth";
import { User } from "lucide-react";

export default async function TopBar() {
  const session = await auth();
  const userName = session?.user?.name || session?.user?.email || "User";

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-100 bg-white/80 px-6 backdrop-blur-md">
      {/* Spacer for mobile menu button */}
      <div className="md:hidden w-12" />

      <div className="flex-1">
        <p className="text-xs font-medium text-slate-400">Welcome back,</p>
        <p className="text-sm font-semibold text-slate-800">{userName}</p>
      </div>

      <div className="flex items-center space-x-4">
        {/* User avatar / profile button */}
        <div className="flex items-center space-x-2 rounded-full border border-slate-100 bg-slate-50 px-3 py-1.5 shadow-sm/5">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white font-medium text-xs">
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className="hidden sm:inline text-xs font-semibold text-slate-700 truncate max-w-[120px]">
            {userName}
          </span>
        </div>
      </div>
    </header>
  );
}
