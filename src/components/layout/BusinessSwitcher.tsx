"use client";

import * as React from "react";
import { useBusinessStore } from "@/lib/store";
import { getBusinesses } from "@/actions/businesses";
import { Building2, ChevronDown, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function BusinessSwitcher() {
  const { activeBusinessId, setActiveBusinessId } = useBusinessStore();
  const [businesses, setBusinesses] = React.useState<any[]>([]);
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const load = React.useCallback(async () => {
    const res = await getBusinesses();
    if (res.success && res.list) {
      setBusinesses(res.list);
      // Auto-select first business if none selected
      if (res.list.length > 0 && !activeBusinessId) {
        setActiveBusinessId(res.list[0].id);
      }
    }
  }, [activeBusinessId, setActiveBusinessId]);

  React.useEffect(() => {
    load();
  }, [load]);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeBusiness = businesses.find((b) => b.id === activeBusinessId) || businesses[0];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white p-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all"
      >
        <div className="flex items-center space-x-2 text-left truncate">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">
            {activeBusiness?.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeBusiness.logo}
                alt={activeBusiness.name}
                className="h-8 w-8 rounded-md object-contain"
              />
            ) : (
              <Building2 className="h-4 w-4" />
            )}
          </div>
          <div className="truncate">
            <p className="font-semibold text-slate-800 truncate text-sm leading-tight">
              {activeBusiness?.name || "Select Business"}
            </p>
            <p className="text-[11px] text-slate-500 font-normal truncate mt-0.5">
              {activeBusiness?.taxId || "No Tax ID"}
            </p>
          </div>
        </div>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-lg border border-slate-100 bg-white p-1 shadow-lg animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="px-2 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            My Businesses
          </div>
          {businesses.map((business) => (
            <button
              key={business.id}
              onClick={() => {
                setActiveBusinessId(business.id);
                setIsOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors",
                business.id === activeBusinessId && "bg-indigo-50/50 font-medium text-indigo-700"
              )}
            >
              <div className="flex items-center space-x-2 truncate">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-100 text-slate-600">
                  {business.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={business.logo}
                      alt={business.name}
                      className="h-6 w-6 rounded object-contain"
                    />
                  ) : (
                    <Building2 className="h-3 w-3" />
                  )}
                </div>
                <span className="truncate text-sm font-medium">{business.name}</span>
              </div>
              {business.id === activeBusinessId && (
                <Check className="h-4 w-4 shrink-0 text-indigo-600" />
              )}
            </button>
          ))}

          <div className="my-1 border-t border-slate-100" />
          <Link
            href="/businesses/new"
            onClick={() => setIsOpen(false)}
            className="flex items-center space-x-2 rounded-md px-2 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50/50 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create New Business</span>
          </Link>
        </div>
      )}
    </div>
  );
}
