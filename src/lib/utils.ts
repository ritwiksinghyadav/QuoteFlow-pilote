import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function getStatusColor(status: string) {
  const map: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-600",
    SENT: "bg-blue-100 text-blue-700",
    ACCEPTED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
    PAID: "bg-emerald-100 text-emerald-700",
    OVERDUE: "bg-orange-100 text-orange-700",
    CANCELLED: "bg-gray-100 text-gray-500",
  };
  return map[status] || "bg-slate-100 text-slate-600";
}

export function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    DRAFT: "Draft",
    SENT: "Sent",
    ACCEPTED: "Accepted",
    REJECTED: "Rejected",
    PAID: "Paid",
    OVERDUE: "Overdue",
    CANCELLED: "Cancelled",
  };
  return map[status] || status;
}

export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
];

export const UNITS = ["pcs", "hrs", "days", "kg", "g", "L", "m", "sqft", "sqm", "set", "lot"];

export const DEFAULT_TERMS = `1. Payment is due within the period stated above.
2. Please include the invoice number in your payment reference.
3. Goods once sold will not be taken back.
4. All disputes are subject to local jurisdiction.`;

export const DEFAULT_TAX_PRESETS = [
  { name: "GST 18%", taxes: [{ name: "GST", rate: 18 }] },
  { name: "GST 12%", taxes: [{ name: "GST", rate: 12 }] },
  { name: "CGST + SGST 18%", taxes: [{ name: "CGST", rate: 9 }, { name: "SGST", rate: 9 }] },
  { name: "CGST + SGST 12%", taxes: [{ name: "CGST", rate: 6 }, { name: "SGST", rate: 6 }] },
  { name: "VAT 5%", taxes: [{ name: "VAT", rate: 5 }] },
];
