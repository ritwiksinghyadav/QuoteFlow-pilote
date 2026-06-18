"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  FileSpreadsheet,
  Users,
  Building2,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import * as React from "react";
import { signOut } from "next-auth/react";
import BusinessSwitcher from "./BusinessSwitcher";

const menuItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/quotations", label: "Quotations", icon: FileSpreadsheet },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/businesses", label: "Businesses", icon: Building2 },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-40 rounded-md bg-white p-2 border border-slate-200 shadow-sm md:hidden text-slate-700 focus:outline-none"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/20 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-30 flex w-64 flex-col border-r border-slate-100 bg-white px-4 py-6 shadow-sm/5 transition-transform duration-300 md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo area */}
        <div className="mb-6 flex items-center space-x-2.5 px-2 group cursor-pointer">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-100 group-hover:scale-105 transition-transform duration-300">
            <span className="font-bold text-lg leading-none">Q</span>
          </div>
          <div>
            <h1 className="font-bold text-slate-900 tracking-tight leading-none text-base group-hover:text-indigo-600 transition-colors">
              QuoteFlow
            </h1>
            <p className="text-xs text-slate-500 font-semibold tracking-tight mt-0.5">Invoice Management</p>
          </div>
        </div>

        {/* Business Switcher */}
        <div className="mb-6">
          <BusinessSwitcher />
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1">
          {menuItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center space-x-3 py-2.5 px-4 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-indigo-50/70 text-indigo-600 border-l-4 border-indigo-600 rounded-r-xl rounded-l-none -ml-4 pl-3 font-semibold"
                    : "rounded-xl text-slate-500 hover:bg-slate-50/50 hover:text-slate-900"
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0 transition-colors duration-200", isActive ? "text-indigo-600" : "text-slate-400")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer/Logout */}
        <div className="mt-auto border-t border-slate-100 pt-4">
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center space-x-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors duration-200"
          >
            <LogOut className="h-4 w-4 text-slate-400 group-hover:text-red-600" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
