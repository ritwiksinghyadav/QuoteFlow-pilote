import { type DocumentItem, type DocumentTax } from "@prisma/client";

export interface TaxLine {
  name: string;
  rate: number;
}

export interface ItemInput {
  quantity: number;
  unitPrice: number;
}

export function calcItemTotal(item: ItemInput): number {
  return Math.round(item.quantity * item.unitPrice * 100) / 100;
}

export function calcSubtotal(items: ItemInput[]): number {
  return Math.round(items.reduce((sum, i) => sum + calcItemTotal(i), 0) * 100) / 100;
}

export function calcDiscount(
  subtotal: number,
  discountType: "PERCENTAGE" | "FIXED",
  discountValue: number
): number {
  if (discountValue <= 0) return 0;
  if (discountType === "PERCENTAGE") {
    return Math.round((subtotal * discountValue) / 100 * 100) / 100;
  }
  return Math.min(discountValue, subtotal);
}

export function calcTaxAmount(base: number, rate: number): number {
  return Math.round(base * rate / 100 * 100) / 100;
}

export function calcTotals(
  items: ItemInput[],
  taxes: TaxLine[],
  discountType: "PERCENTAGE" | "FIXED",
  discountValue: number,
  shipping: number
) {
  const subtotal = calcSubtotal(items);
  const discountAmount = calcDiscount(subtotal, discountType, discountValue);
  const taxableBase = subtotal - discountAmount;
  const taxAmount = taxes.reduce(
    (sum, t) => sum + calcTaxAmount(taxableBase, t.rate),
    0
  );
  const total = taxableBase + taxAmount + (shipping || 0);

  return {
    subtotal,
    discountAmount: Math.round(discountAmount * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    total: Math.round(total * 100) / 100,
  };
}

export function formatCurrency(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}
