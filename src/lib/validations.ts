import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const businessSchema = z.object({
  name: z.string().min(1, "Business name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  taxId: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
  currency: z.string().default("INR"),
  invoicePrefix: z.string().min(1).max(10).default("INV"),
  quotationPrefix: z.string().min(1).max(10).default("QUO"),
});

export const clientSchema = z.object({
  name: z.string().min(1, "Client name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  taxId: z.string().optional(),
  notes: z.string().optional(),
  businessId: z.string().min(1, "Business is required"),
});

const taxLineSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Tax name required"),
  rate: z.number().min(0).max(100),
  amount: z.number().optional().default(0),
});

const documentItemSchema = z.object({
  id: z.string().optional(),
  position: z.number().int().optional().default(0),
  name: z.string().min(1, "Item name is required"),
  description: z.string().optional(),
  quantity: z.number().min(0.01, "Quantity must be positive").optional().default(1),
  unit: z.string().optional(),
  unitPrice: z.number().min(0, "Price must be non-negative").optional().default(0),
  total: z.number().optional().default(0),
});

export const documentSchema = z.object({
  businessId: z.string().min(1, "Business is required"),
  clientId: z.string().optional(),
  type: z.enum(["QUOTATION", "INVOICE"]),
  title: z.string().optional(),
  issueDate: z.string().or(z.date()),
  dueDate: z.string().or(z.date()).optional().nullable(),
  currency: z.string().default("INR"),
  discountType: z.enum(["PERCENTAGE", "FIXED"]).default("PERCENTAGE"),
  discountValue: z.number().min(0).default(0),
  shipping: z.number().min(0).default(0),
  notes: z.string().optional(),
  terms: z.string().optional(),
  items: z.array(documentItemSchema).min(1, "At least one item is required"),
  taxes: z.array(taxLineSchema).default([]),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type BusinessInput = z.infer<typeof businessSchema>;
export type ClientInput = z.infer<typeof clientSchema>;
export type DocumentInput = z.infer<typeof documentSchema>;
export type DocumentItemInput = z.infer<typeof documentItemSchema>;
export type TaxLineInput = z.infer<typeof taxLineSchema>;
