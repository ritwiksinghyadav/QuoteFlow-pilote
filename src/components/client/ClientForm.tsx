"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clientSchema, ClientInput } from "@/lib/validations";
import { createClient, updateClient } from "@/actions/clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { Save, User, AlertCircle } from "lucide-react";

interface ClientFormProps {
  initialData?: any;
  businesses: any[];
  mode: "create" | "edit";
}

export default function ClientForm({ initialData, businesses, mode }: ClientFormProps) {
  const router = useRouter();
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClientInput>({
    resolver: zodResolver(clientSchema),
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
      notes: "",
      businessId: businesses.length > 0 ? businesses[0].id : "",
    },
  });

  const onSubmit = async (data: ClientInput) => {
    setError("");
    setLoading(true);

    try {
      if (mode === "create") {
        const res = await createClient(data);
        if (res.error) {
          setError(res.error);
          setLoading(false);
        } else {
          router.push("/clients");
        }
      } else {
        const res = await updateClient(initialData.id, data);
        if (res.error) {
          setError(res.error);
          setLoading(false);
        } else {
          router.push("/clients");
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
          <User className="h-5 w-5 text-indigo-600 animate-pulse" />
          {mode === "create" ? "Add Client Profile" : "Edit Client Profile"}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-4 sm:pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {error && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Business selection (only if creating a client) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Associate with Business *
              </label>
              {mode === "create" ? (
                <Select {...register("businessId")} className="text-sm font-semibold h-9">
                  {businesses.map((biz) => (
                    <option key={biz.id} value={biz.id}>
                      {biz.name}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input
                  value={initialData.business?.name || "Business"}
                  disabled
                  className="bg-slate-50 text-slate-500 text-sm font-medium h-9"
                />
              )}
              {errors.businessId && (
                <p className="text-xs text-red-500 mt-1">{errors.businessId.message}</p>
              )}
            </div>

            {/* General Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Client / Company Name *
                </label>
                <Input
                  placeholder="e.g. Acme Corporation / Jane Smith"
                  className="text-sm h-9"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Client TAX / VAT ID
                </label>
                <Input
                  placeholder="e.g. GSTIN / EIN details"
                  className="text-sm h-9"
                  {...register("taxId")}
                />
              </div>
            </div>

            {/* Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Client Email Address
                </label>
                <Input
                  type="email"
                  placeholder="accounts@clientdomain.com"
                  className="text-sm h-9"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Client Phone Number
                </label>
                <Input
                  placeholder="Contact number"
                  className="text-sm h-9"
                  {...register("phone")}
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1 border-t border-slate-50 pt-4">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Billing Address Line
              </label>
              <textarea
                placeholder="Billing address..."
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
                <Input placeholder="City" className="text-sm h-9" {...register("city")} />
              </div>
              <div className="space-y-1 col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  State
                </label>
                <Input placeholder="State" className="text-sm h-9" {...register("state")} />
              </div>
              <div className="space-y-1 col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  PIN Code
                </label>
                <Input placeholder="PIN Code" className="text-sm h-9" {...register("postalCode")} />
              </div>
              <div className="space-y-1 col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Country
                </label>
                <Input placeholder="Country" className="text-sm h-9" {...register("country")} />
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-1 border-t border-slate-50 pt-4">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Private Notes (Optional)
              </label>
              <textarea
                placeholder="Internal details regarding client interactions..."
                rows={2}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                {...register("notes")}
              />
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full h-11 font-bold shadow-md hover:scale-[1.01] hover:-translate-y-0.5 transition-all duration-200 mt-2">
            <Save className="h-4 w-4 mr-2" />
            {loading ? "Saving Profile..." : "Save Client Profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
