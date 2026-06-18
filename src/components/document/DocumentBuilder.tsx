"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { documentSchema, DocumentInput } from "@/lib/validations";
import { createDocument, updateDocument } from "@/actions/documents";
import { createClient } from "@/actions/clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { cn, CURRENCIES, UNITS, DEFAULT_TERMS, DEFAULT_TAX_PRESETS } from "@/lib/utils";
import { Plus, Trash2, Save, Eye, Settings, AlertCircle, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import DocumentPreview from "./DocumentPreview";

interface DocumentBuilderProps {
  initialData?: any;
  businesses: any[];
  clients: any[];
  mode: "create" | "edit";
}

export default function DocumentBuilder({
  initialData,
  businesses,
  clients: initialClients,
  mode,
}: DocumentBuilderProps) {
  const router = useRouter();
  const [clients, setClients] = React.useState<any[]>(initialClients);
  const [activeTab, setActiveTab] = React.useState<"edit" | "preview">("edit");
  const [selectedBusinessId, setSelectedBusinessId] = React.useState(
    initialData?.businessId || (businesses.length > 0 ? businesses[0].id : "")
  );

  // Client dialog
  const [isClientOpen, setIsClientOpen] = React.useState(false);
  const [newClientName, setNewClientName] = React.useState("");
  const [newClientEmail, setNewClientEmail] = React.useState("");
  const [newClientPhone, setNewClientPhone] = React.useState("");
  const [newClientAddress, setNewClientAddress] = React.useState("");
  const [clientError, setClientError] = React.useState("");
  const [isClientLoading, setIsClientLoading] = React.useState(false);

  // Active business & client details
  const activeBusiness = businesses.find((b) => b.id === selectedBusinessId) || businesses[0];

  // React Hook Form
  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<any>({
    resolver: zodResolver(documentSchema),
    defaultValues: initialData
      ? {
          businessId: initialData.businessId || selectedBusinessId,
          clientId: initialData.clientId || "",
          type: initialData.type,
          title: initialData.title || "",
          issueDate: initialData.issueDate
            ? new Date(initialData.issueDate).toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0],
          dueDate: initialData.dueDate
            ? new Date(initialData.dueDate).toISOString().split("T")[0]
            : "",
          currency: initialData.currency || activeBusiness?.currency || "INR",
          discountType: initialData.discountType || "PERCENTAGE",
          discountValue: initialData.discountValue || 0,
          shipping: initialData.shipping || 0,
          notes: initialData.notes || "",
          terms: initialData.terms || DEFAULT_TERMS,
          items: initialData.items
            ? initialData.items.map((i: any) => ({
                name: i.name,
                description: i.description || "",
                quantity: i.quantity,
                unit: i.unit || "pcs",
                unitPrice: i.unitPrice,
              }))
            : [{ name: "", description: "", quantity: 1, unit: "pcs", unitPrice: 0 }],
          taxes: initialData.taxes
            ? initialData.taxes.map((t: any) => ({
                name: t.name,
                rate: t.rate,
              }))
            : [],
        }
      : {
          businessId: selectedBusinessId,
          clientId: "",
          type: "QUOTATION",
          title: "",
          issueDate: new Date().toISOString().split("T")[0],
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0], // Default 14 days out
          currency: activeBusiness?.currency || "INR",
          discountType: "PERCENTAGE",
          discountValue: 0,
          shipping: 0,
          notes: "",
          terms: DEFAULT_TERMS,
          items: [{ name: "", description: "", quantity: 1, unit: "pcs", unitPrice: 0 }],
          taxes: [],
        },
  });

  const { fields: itemFields, append: appendItem, remove: removeItem } = useFieldArray({
    control,
    name: "items",
  });

  const { fields: taxFields, append: appendTax, remove: removeTax } = useFieldArray({
    control,
    name: "taxes",
  });

  // Sync business switch
  React.useEffect(() => {
    if (selectedBusinessId) {
      setValue("businessId", selectedBusinessId);
      const biz = businesses.find((b) => b.id === selectedBusinessId);
      if (biz && !initialData) {
        setValue("currency", biz.currency);
      }
    }
  }, [selectedBusinessId, businesses, setValue, initialData]);

  const [hasDiscount, setHasDiscount] = React.useState(
    !!initialData?.discountValue && initialData.discountValue > 0
  );
  const [hasShipping, setHasShipping] = React.useState(
    !!initialData?.shipping && initialData.shipping > 0
  );

  const handleDiscountToggle = (checked: boolean) => {
    setHasDiscount(checked);
    if (!checked) {
      setValue("discountValue", 0);
      setValue("discountType", "PERCENTAGE");
    }
  };

  const handleShippingToggle = (checked: boolean) => {
    setHasShipping(checked);
    if (!checked) {
      setValue("shipping", 0);
    }
  };

  // Watched state for Live Preview
  const watchedForm = watch();
  const selectedClientId = watch("clientId");
  const activeClient = clients.find((c) => c.id === selectedClientId);

  const applyTaxPreset = (presetIndex: number) => {
    // Clear old taxes
    setValue("taxes", []);
    if (presetIndex >= 0) {
      const preset = DEFAULT_TAX_PRESETS[presetIndex];
      preset.taxes.forEach((tax) => {
        appendTax({ name: tax.name, rate: tax.rate });
      });
    }
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName) {
      setClientError("Name is required");
      return;
    }
    setClientError("");
    setIsClientLoading(true);

    const res = await createClient({
      name: newClientName,
      email: newClientEmail,
      phone: newClientPhone,
      address: newClientAddress,
      businessId: selectedBusinessId,
    });

    setIsClientLoading(false);
    if (res.success && res.client) {
      setClients((prev) => [...prev, res.client]);
      setValue("clientId", res.client.id);
      setIsClientOpen(false);
      // Reset fields
      setNewClientName("");
      setNewClientEmail("");
      setNewClientPhone("");
      setNewClientAddress("");
    } else {
      setClientError(res.error || "Failed to create client");
    }
  };

  const onSubmit = async (data: DocumentInput) => {
    const submissionData = {
      ...data,
      discountValue: hasDiscount ? Number(data.discountValue) || 0 : 0,
      discountType: hasDiscount ? data.discountType : "PERCENTAGE",
      shipping: hasShipping ? Number(data.shipping) || 0 : 0,
    };

    if (mode === "create") {
      const res = await createDocument(submissionData);
      if (res.success && res.document) {
        router.push(data.type === "INVOICE" ? "/invoices" : "/quotations");
      } else {
        alert(res.error || "Failed to create document");
      }
    } else {
      const res = await updateDocument(initialData.id, submissionData);
      if (res.success && res.document) {
        router.push(data.type === "INVOICE" ? `/invoices/${initialData.id}` : `/quotations/${initialData.id}`);
      } else {
        alert(res.error || "Failed to update document");
      }
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Mobile Tab Navigation */}
      <div className="flex lg:hidden bg-slate-100 rounded-xl p-1 shadow-inner max-w-md mx-auto">
        <button
          type="button"
          onClick={() => setActiveTab("edit")}
          className={cn(
            "flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all duration-200",
            activeTab === "edit"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          )}
        >
          Edit Details
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("preview")}
          className={cn(
            "flex-1 text-center py-2 text-xs font-bold rounded-lg transition-all duration-200",
            activeTab === "preview"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          )}
        >
          Live Preview
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start p-1">
        {/* Editor Column */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className={cn("w-full lg:w-[56%] space-y-6", activeTab === "edit" ? "block" : "hidden lg:block")}
        >
        <Card className="shadow-md/5 border-slate-100/80 rounded-2xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-50">
            <div>
              <CardTitle className="text-lg sm:text-xl font-bold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600 animate-pulse shrink-0" />
                <span>{mode === "create" ? "Create Document" : "Edit Document"}</span>
              </CardTitle>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Business:</span>
              <Select
                value={selectedBusinessId}
                onChange={(e) => setSelectedBusinessId(e.target.value)}
                className="w-[160px] sm:w-[180px] h-9 text-xs font-semibold"
              >
                {businesses.map((biz) => (
                  <option key={biz.id} value={biz.id}>
                    {biz.name}
                  </option>
                ))}
              </Select>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6 space-y-3.5 pt-3.5 sm:pt-4">
            {/* Type / Client / Currency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                  Document Type
                </label>
                <Select {...register("type")} className="text-sm font-semibold h-9">
                  <option value="QUOTATION">Quotation</option>
                  <option value="INVOICE">Invoice</option>
                </Select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    Client
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsClientOpen(true)}
                    className="text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-0.5"
                  >
                    <Plus className="h-3 w-3" /> Add Client
                  </button>
                </div>
                <Select {...register("clientId")} className="text-sm h-9">
                  <option value="">Select a Client</option>
                  {clients
                    .filter((c) => c.businessId === selectedBusinessId)
                    .map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name} {client.email ? `(${client.email})` : ""}
                      </option>
                    ))}
                </Select>
                {errors.clientId && (
                  <p className="text-xs text-red-500 mt-1">{errors.clientId.message?.toString()}</p>
                )}
              </div>
            </div>

            {/* Title / Number Prefills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                  Title (Optional)
                </label>
                <Input
                  {...register("title")}
                  placeholder="e.g. Website Redesign Project"
                  className="text-sm h-9"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                  Currency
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

            {/* Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                  Issue Date
                </label>
                <Input type="date" {...register("issueDate")} className="text-sm h-9" />
                {errors.issueDate && (
                  <p className="text-xs text-red-500 mt-1">{errors.issueDate.message?.toString()}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                  Due / Expiration Date
                </label>
                <Input type="date" {...register("dueDate")} className="text-sm h-9" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Line Items Card */}
        <Card className="shadow-md/5 border-slate-100/80 rounded-2xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-3 border-b border-slate-50 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold text-slate-800">Line Items</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => appendItem({ name: "", description: "", quantity: 1, unit: "pcs", unitPrice: 0 })}
              className="h-8 text-xs font-bold border-indigo-100 text-indigo-700 hover:bg-indigo-50/50 transition-colors"
            >
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Item
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
              {itemFields.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400 italic">
                  No line items. Add at least one item to continue.
                </div>
              ) : (
                itemFields.map((field, index) => {
                  const currentItem = watchedForm.items?.[index];
                  const isFlat = currentItem?.unit === "flat";

                  return (
                    <div key={field.id} className="p-3 sm:p-4 space-y-2.5 bg-slate-50/20 hover:bg-slate-50/40 transition-colors group animate-in fade-in slide-in-from-top-1 duration-200">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <Input
                            {...register(`items.${index}.name` as const)}
                            placeholder="Item name (e.g. Consulting Support)"
                            className="text-sm font-semibold h-9 border-slate-200 focus:ring-indigo-500"
                          />
                          {((errors.items as any)?.[index]?.name) && (
                            <p className="text-[10px] text-red-500 mt-1">
                              {((errors.items as any)?.[index]?.name?.message)?.toString()}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (isFlat) {
                                setValue(`items.${index}.unit`, "pcs");
                                setValue(`items.${index}.quantity`, 1);
                                setValue(`items.${index}.unitPrice`, 0);
                              } else {
                                setValue(`items.${index}.unit`, "flat");
                                setValue(`items.${index}.quantity`, 1);
                              }
                            }}
                            className={cn(
                              "text-[10px] font-bold px-2.5 h-9 rounded-lg border transition-all duration-200 select-none",
                              isFlat
                                ? "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100/50"
                                : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-700"
                            )}
                          >
                            {isFlat ? "Flat Fee" : "Detailed"}
                          </button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(index)}
                            className="h-9 w-9 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {isFlat ? (
                        <div className="grid grid-cols-4 gap-2.5">
                          <div className="col-span-4">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">Flat Amount</label>
                            <Input
                              type="number"
                              step="any"
                              {...register(`items.${index}.unitPrice` as const, { valueAsNumber: true })}
                              className="h-9 text-sm text-right pr-3 border-slate-200 focus:ring-indigo-500"
                              placeholder="0.00"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-4 gap-2.5">
                          <div className="col-span-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">Qty</label>
                            <Input
                              type="number"
                              step="any"
                              {...register(`items.${index}.quantity` as const, { valueAsNumber: true })}
                              className="h-9 text-sm px-2 text-right border-slate-200 focus:ring-indigo-500"
                            />
                          </div>
                          <div className="col-span-1">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">Unit</label>
                            <Select
                              {...register(`items.${index}.unit` as const)}
                              className="h-9 text-sm px-2 border-slate-200 bg-white"
                            >
                              {UNITS.map((unit) => (
                                <option key={unit} value={unit}>
                                  {unit}
                                </option>
                              ))}
                            </Select>
                          </div>
                          <div className="col-span-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">Unit Price</label>
                            <Input
                              type="number"
                              step="any"
                              {...register(`items.${index}.unitPrice` as const, { valueAsNumber: true })}
                              className="h-9 text-sm px-2 text-right border-slate-200 focus:ring-indigo-500"
                              placeholder="0.00"
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <Input
                          {...register(`items.${index}.description` as const)}
                          placeholder="Item sub-details or specifics (optional)"
                          className="text-xs h-8.5 border-dashed border-slate-200 placeholder:text-slate-400 bg-white/50 focus:bg-white"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Taxes & Discounts Card */}
        <Card className="shadow-md/5 border-slate-100/80 rounded-2xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-3 border-b border-slate-50">
            <CardTitle className="text-base font-bold text-slate-800">Tax & Adjustments</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-4 pt-3.5 sm:pt-4">
            {/* Toggles for Optional Fields */}
            <div className="flex flex-wrap gap-5 py-1.5 border-b border-slate-100/60 pb-3">
              <label className="flex items-center space-x-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={hasDiscount}
                  onChange={(e) => handleDiscountToggle(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 transition-colors cursor-pointer"
                />
                <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors select-none">
                  Apply Discount
                </span>
              </label>

              <label className="flex items-center space-x-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={hasShipping}
                  onChange={(e) => handleShippingToggle(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4 transition-colors cursor-pointer"
                />
                <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors select-none">
                  Add Shipping / Extra Charges
                </span>
              </label>
            </div>

            {/* Collapsible Discount Input Section */}
            {hasDiscount && (
              <div className="grid grid-cols-2 gap-3 p-3 bg-indigo-50/20 rounded-xl border border-indigo-100/50 transition-all duration-300 animate-in fade-in slide-in-from-top-1">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Discount Type
                  </label>
                  <Select {...register("discountType")} className="h-9 text-sm bg-white border-slate-200">
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount</option>
                  </Select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Discount Value
                  </label>
                  <Input
                    type="number"
                    step="any"
                    {...register("discountValue", { valueAsNumber: true })}
                    className="h-9 text-sm text-right bg-white border-slate-200 focus:ring-indigo-500"
                    placeholder="0"
                  />
                </div>
              </div>
            )}

            {/* Collapsible Shipping Input Section */}
            {hasShipping && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 transition-all duration-300 animate-in fade-in slide-in-from-top-1">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                    Shipping & Extra Charges
                  </label>
                  <Input
                    type="number"
                    step="any"
                    {...register("shipping", { valueAsNumber: true })}
                    className="h-9 text-sm text-right bg-white border-slate-200 focus:ring-indigo-500"
                    placeholder="0.00"
                  />
                </div>
              </div>
            )}

            {/* Taxes */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Tax Rates
                </label>
                <div className="flex gap-2 w-full sm:w-auto justify-between sm:justify-end">
                  <Select
                    onChange={(e) => applyTaxPreset(Number(e.target.value))}
                    defaultValue=""
                    className="h-9 text-xs w-[130px] border-slate-200 bg-white"
                  >
                    <option value="" disabled>Presets...</option>
                    {DEFAULT_TAX_PRESETS.map((preset, idx) => (
                      <option key={idx} value={idx}>
                        {preset.name}
                      </option>
                    ))}
                    <option value="-1">No Tax preset</option>
                  </Select>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => appendTax({ name: "GST", rate: 18 })}
                    className="h-9 text-xs font-bold border-slate-200 text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-3 w-3 mr-1" /> Add Tax
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                {taxFields.map((field, index) => (
                  <div key={field.id} className="flex items-center gap-2 bg-slate-50/50 p-2 rounded-lg border border-slate-100">
                    <Input
                      {...register(`taxes.${index}.name` as const)}
                      placeholder="Tax Name (e.g. CGST)"
                      className="h-9 text-sm flex-1 bg-white border-slate-200"
                    />
                    <Input
                      type="number"
                      step="any"
                      {...register(`taxes.${index}.rate` as const, { valueAsNumber: true })}
                      placeholder="Rate (%)"
                      className="h-9 text-sm w-[80px] text-right bg-white border-slate-200"
                    />
                    <span className="text-sm font-medium text-slate-400 shrink-0">%</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTax(index)}
                      className="h-9 w-9 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes & Terms */}
        <Card className="shadow-md/5 border-slate-100/80 rounded-2xl bg-white/95 backdrop-blur-sm">
          <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-3 border-b border-slate-50">
            <CardTitle className="text-base font-bold text-slate-800">Notes & Terms</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-4 pt-3.5 sm:pt-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                Additional Notes
              </label>
              <textarea
                {...register("notes")}
                placeholder="Message to client (payment details, greeting, etc.)"
                rows={3}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                Terms & Conditions
              </label>
              <textarea
                {...register("terms")}
                placeholder="Payment terms, business policy, etc."
                rows={4}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              />
            </div>
          </CardContent>
        </Card>

        {/* Action button */}
        <Button type="submit" disabled={isSubmitting} className="w-full h-11 text-sm font-bold shadow-md">
          <Save className="h-4 w-4 mr-2" />
          {isSubmitting
            ? "Saving..."
            : mode === "create"
            ? `Save ${watchedForm.type === "INVOICE" ? "Invoice" : "Quotation"}`
            : "Update Document"}
        </Button>
      </form>

      {/* Preview Column */}
      <div className={cn("w-full lg:w-[44%] lg:sticky lg:top-24 space-y-4", activeTab === "preview" ? "block" : "hidden lg:block")}>
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Eye className="h-4 w-4 text-slate-400" />
            Live Preview
          </h2>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wide">
            Realtime
          </span>
        </div>
        <DocumentPreview
          data={watchedForm}
          business={activeBusiness}
          client={activeClient}
          number={initialData?.number || "DRAFT-XXXX"}
        />
      </div>
    </div>

      {/* Add Client Dialog */}
      <Dialog open={isClientOpen} onOpenChange={setIsClientOpen}>
        <DialogContent onClose={() => setIsClientOpen(false)} className="max-w-md">
          <DialogHeader>
            <DialogTitle>Quick-Add Client</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddClient} className="space-y-4">
            {clientError && (
              <div className="flex items-center gap-1.5 text-xs text-red-600 bg-red-50 p-2.5 rounded-lg">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{clientError}</span>
              </div>
            )}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                Client Name *
              </label>
              <Input
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
                placeholder="Acme Corporation / Jane Doe"
                className="text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                Email
              </label>
              <Input
                type="email"
                value={newClientEmail}
                onChange={(e) => setNewClientEmail(e.target.value)}
                placeholder="client@company.com"
                className="text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                Phone
              </label>
              <Input
                value={newClientPhone}
                onChange={(e) => setNewClientPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                className="text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">
                Address
              </label>
              <textarea
                value={newClientAddress}
                onChange={(e) => setNewClientAddress(e.target.value)}
                placeholder="Full billing address..."
                rows={3}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsClientOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isClientLoading} className="text-xs font-bold">
                {isClientLoading ? "Adding..." : "Add Client"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
