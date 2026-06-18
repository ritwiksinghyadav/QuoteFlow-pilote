"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { businessSchema, BusinessInput } from "@/lib/validations";
import { createBusiness, updateBusiness } from "@/actions/businesses";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CURRENCIES } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { Save, Building2, AlertCircle } from "lucide-react";

interface BusinessFormProps {
  initialData?: any;
  mode: "create" | "edit";
}

export default function BusinessForm({ initialData, mode }: BusinessFormProps) {
  const router = useRouter();
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(businessSchema),
    defaultValues: initialData || {
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      country: "",
      postalCode: "",
      taxId: "",
      website: "",
      currency: "INR",
      invoicePrefix: "INV",
      quotationPrefix: "QUO",
    },
  });

  const onSubmit = async (data: BusinessInput) => {
    setError("");
    setLoading(true);

    try {
      if (mode === "create") {
        const res = await createBusiness(data);
        if (res.error) {
          setError(res.error);
          setLoading(false);
        } else {
          router.push("/businesses");
        }
      } else {
        const res = await updateBusiness(initialData.id, data);
        if (res.error) {
          setError(res.error);
          setLoading(false);
        } else {
          router.push("/businesses");
        }
      }
    } catch (err: any) {
      setError("An unexpected error occurred.");
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto shadow-xl/5 border border-slate-100/80 rounded-2xl bg-white/95 backdrop-blur-sm">
      <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-3 border-b border-slate-50">
        <CardTitle className="text-lg sm:text-xl font-bold flex items-center gap-2 text-slate-800">
          <Building2 className="h-5 w-5 text-indigo-600 animate-pulse" />
          {mode === "create" ? "Create Business Profile" : "Edit Business Settings"}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-4 sm:pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {error && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 p-3 rounded-xl border border-red-100 animate-in fade-in slide-in-from-top-1">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* General Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Business Name *
                </label>
                <Input
                  placeholder="e.g. Acme Services Private Limited"
                  className="text-sm h-9"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs text-red-500 mt-1">{errors.name.message?.toString()}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  TAX / VAT / GST Registration ID
                </label>
                <Input
                  placeholder="e.g. 27AAAAA0000A1Z5"
                  className="text-sm h-9"
                  {...register("taxId")}
                />
              </div>
            </div>

            {/* Email / Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Contact Email
                </label>
                <Input
                  type="email"
                  placeholder="billing@company.com"
                  className="text-sm h-9"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1">{errors.email.message?.toString()}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Contact Phone
                </label>
                <Input
                  placeholder="+91 XXXXX XXXXX"
                  className="text-sm h-9"
                  {...register("phone")}
                />
              </div>
            </div>

            {/* Website / Currency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Website URL
                </label>
                <Input
                  placeholder="https://company.com"
                  className="text-sm h-9"
                  {...register("website")}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Default Currency
                </label>
                <Select {...register("currency")} className="text-sm h-9">
                  {CURRENCIES.map((cur) => (
                    <option key={cur.code} value={cur.code}>
                      {cur.code} ({cur.symbol}) — {cur.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {/* Numbering Prefix defaults */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-50 pt-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Invoice Number Prefix
                </label>
                <Input
                  placeholder="INV"
                  maxLength={10}
                  className="text-sm h-9 font-semibold"
                  {...register("invoicePrefix")}
                />
                {errors.invoicePrefix && (
                  <p className="text-xs text-red-500 mt-1">{errors.invoicePrefix.message?.toString()}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Quotation Number Prefix
                </label>
                <Input
                  placeholder="QUO"
                  maxLength={10}
                  className="text-sm h-9 font-semibold"
                  {...register("quotationPrefix")}
                />
                {errors.quotationPrefix && (
                  <p className="text-xs text-red-500 mt-1">{errors.quotationPrefix.message?.toString()}</p>
                )}
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1 border-t border-slate-50 pt-4">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Billing Address Line
              </label>
              <textarea
                placeholder="Suite 101, Business Park..."
                rows={2}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                {...register("address")}
              />
            </div>

            {/* City / State / Country */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1 col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  City
                </label>
                <Input placeholder="Mumbai" className="text-sm h-9" {...register("city")} />
              </div>
              <div className="space-y-1 col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  State
                </label>
                <Input placeholder="Maharashtra" className="text-sm h-9" {...register("state")} />
              </div>
              <div className="space-y-1 col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  PIN Code
                </label>
                <Input placeholder="400001" className="text-sm h-9" {...register("postalCode")} />
              </div>
              <div className="space-y-1 col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Country
                </label>
                <Input placeholder="India" className="text-sm h-9" {...register("country")} />
              </div>
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full h-11 font-bold shadow-md hover:scale-[1.01] hover:-translate-y-0.5 transition-all duration-200 mt-2">
            <Save className="h-4 w-4 mr-2" />
            {loading ? "Saving Settings..." : "Save Business Profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
