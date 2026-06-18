"use client";

import { DocumentInput } from "@/lib/validations";
import { formatCurrency } from "@/lib/calculations";
import { cn, formatDate } from "@/lib/utils";

interface DocumentPreviewProps {
  data: Partial<DocumentInput>;
  business: any;
  client: any;
  number?: string;
  isPublic?: boolean;
}

export default function DocumentPreview({
  data,
  business,
  client,
  number = "DRAFT-XXXX",
  isPublic = false,
}: DocumentPreviewProps) {
  const items = data.items || [];
  const taxes = data.taxes || [];
  const discountType = data.discountType || "PERCENTAGE";
  const discountValue = data.discountValue || 0;
  const shipping = data.shipping || 0;
  const currency = data.currency || "INR";

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice || 0), 0);
  let discountAmount = 0;
  if (discountType === "PERCENTAGE") {
    discountAmount = (subtotal * discountValue) / 100;
  } else {
    discountAmount = Math.min(discountValue, subtotal);
  }
  const taxableBase = subtotal - discountAmount;
  const taxAmount = taxes.reduce((sum, tax) => sum + (taxableBase * tax.rate / 100), 0);
  const total = taxableBase + taxAmount + Number(shipping);

  return (
    <div className={cn(
      "w-full max-w-[800px] border border-slate-100 bg-white p-6 sm:p-10 shadow-lg rounded-xl text-slate-800",
      isPublic && "mx-auto my-6 border border-slate-200"
    )}>
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-8 border-b border-slate-100">
        <div>
          {business?.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={business.logo}
              alt={business.name}
              className="max-h-16 max-w-[180px] object-contain mb-4"
            />
          ) : (
            <div className="h-12 w-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xl mb-4">
              {business?.name?.charAt(0).toUpperCase() || "B"}
            </div>
          )}
          <h2 className="text-lg font-bold text-slate-900">{business?.name || "Business Name"}</h2>
          <p className="text-xs text-slate-500 max-w-[280px] mt-1 whitespace-pre-line leading-relaxed">
            {[
              business?.address,
              [business?.city, business?.state, business?.postalCode].filter(Boolean).join(", "),
              business?.country,
            ].filter(Boolean).join("\n")}
          </p>
          {business?.taxId && (
            <p className="text-[11px] text-slate-500 font-semibold mt-2">
              TAX ID: <span className="text-slate-700">{business.taxId}</span>
            </p>
          )}
        </div>

        <div className="text-left sm:text-right mt-4 sm:mt-0">
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600 uppercase tracking-wide">
            {data.type || "QUOTATION"}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">{number}</h1>
          {data.title && <p className="text-sm text-slate-500 font-medium mt-1">{data.title}</p>}

          <div className="mt-4 space-y-1 text-xs">
            <p className="text-slate-500">
              Date: <span className="font-semibold text-slate-800">{formatDate(data.issueDate || new Date())}</span>
            </p>
            {data.dueDate && (
              <p className="text-slate-500">
                Due Date: <span className="font-semibold text-slate-800">{formatDate(data.dueDate)}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bill To Section */}
      <div className="py-6 flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bill To</span>
          <h3 className="text-sm font-bold text-slate-900 mt-1">{client?.name || "Client Name"}</h3>
          <p className="text-xs text-slate-500 max-w-[240px] mt-1 whitespace-pre-line leading-relaxed">
            {[
              client?.address,
              [client?.city, client?.state, client?.postalCode].filter(Boolean).join(", "),
              client?.country,
            ].filter(Boolean).join("\n")}
          </p>
          {client?.email && <p className="text-xs text-slate-500 mt-1">{client.email}</p>}
          {client?.phone && <p className="text-xs text-slate-500 mt-0.5">{client.phone}</p>}
          {client?.taxId && (
            <p className="text-[11px] text-slate-500 font-semibold mt-2">
              TAX ID: <span className="text-slate-700">{client.taxId}</span>
            </p>
          )}
        </div>
      </div>

      {/* Line Items Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse min-w-[500px] sm:min-w-0">
          <thead>
            <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
              <th className="py-3 pr-4 font-bold text-left">Item Description</th>
              <th className="py-3 px-4 font-bold text-right w-[80px]">Qty</th>
              <th className="py-3 px-4 font-bold text-right w-[120px]">Unit Price</th>
              <th className="py-3 pl-4 font-bold text-right w-[120px]">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-400 italic">
                  No items added yet.
                </td>
              </tr>
            ) : (
              items.map((item, idx) => (
                <tr key={idx} className="align-top border-b border-slate-100/50">
                  <td className="py-4 pr-4">
                    <p className="font-semibold text-slate-800">{item.name || `Item #${idx + 1}`}</p>
                    {item.description && (
                      <p className="text-slate-400 mt-0.5 max-w-[360px] leading-relaxed whitespace-pre-line text-[11px]">
                        {item.description}
                      </p>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right font-medium text-slate-500">
                    {item.unit === "flat" ? "—" : `${item.quantity} ${item.unit || ""}`}
                  </td>
                  <td className="py-4 px-4 text-right font-medium text-slate-500">
                    {item.unit === "flat" ? "—" : formatCurrency(item.unitPrice || 0, currency)}
                  </td>
                  <td className="py-4 pl-4 text-right font-extrabold text-slate-800">
                    {formatCurrency((item.quantity || 0) * (item.unitPrice || 0), currency)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Totals Section */}
      <div className="mt-6 flex flex-col sm:flex-row justify-between items-start gap-6 pt-6 border-t border-slate-100">
        {/* Notes/Terms block */}
        <div className="flex-1 space-y-4 w-full">
          {data.notes && (
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notes</h4>
              <p className="text-xs text-slate-500 whitespace-pre-line leading-relaxed">{data.notes}</p>
            </div>
          )}
          {data.terms && (
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Terms & Conditions</h4>
              <p className="text-xs text-slate-500 whitespace-pre-line leading-relaxed">{data.terms}</p>
            </div>
          )}
        </div>

        {/* Math summary */}
        <div className="w-full sm:w-[280px] space-y-2.5 text-xs text-slate-600">
          <div className="flex justify-between">
            <span className="text-slate-400">Subtotal</span>
            <span className="font-semibold text-slate-800">{formatCurrency(subtotal, currency)}</span>
          </div>

          {discountValue > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>
                Discount ({discountType === "PERCENTAGE" ? `${discountValue}%` : "Fixed"})
              </span>
              <span>-{formatCurrency(discountAmount, currency)}</span>
            </div>
          )}

          {taxes.map((tax, idx) => (
            <div key={idx} className="flex justify-between text-slate-500">
              <span>{tax.name} ({tax.rate}%)</span>
              <span>{formatCurrency((taxableBase * tax.rate) / 100, currency)}</span>
            </div>
          ))}

          {shipping > 0 && (
            <div className="flex justify-between">
              <span className="text-slate-400">Shipping / Extra Charges</span>
              <span className="font-semibold text-slate-800">{formatCurrency(shipping, currency)}</span>
            </div>
          )}

          <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-bold text-slate-900">
            <span>Total Amount</span>
            <span className="text-indigo-600 text-base">{formatCurrency(total, currency)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
