"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { invoiceSchema, type InvoiceInput } from "@/lib/validators";
import { cn, formatCurrency } from "@/lib/utils";

interface InvoiceFormProps {
 clients: { id: string; name: string }[];
 projects: { id: string; name: string }[];
 initialData?: Partial<InvoiceInput>;
 onSubmit: (data: InvoiceInput) => void;
 loading?: boolean;
 submitLabel?: string;
}

export function InvoiceForm({ clients, projects, initialData, onSubmit, loading, submitLabel = "Create Invoice" }: InvoiceFormProps) {
 const [lineItems, setLineItems] = useState(
 initialData?.lineItems?.length ? initialData.lineItems : [{ description: "", quantity: 1, unitPrice: 0 }]
 );
 const [taxRate, setTaxRate] = useState(initialData?.taxRate ?? 0);
 const [notes, setNotes] = useState(initialData?.notes ?? "");
 const [clientId, setClientId] = useState(initialData?.clientId ?? "");
 const [projectId, setProjectId] = useState(initialData?.projectId ?? "none");
 const [issueDate, setIssueDate] = useState(initialData?.issueDate ?? new Date().toISOString().split("T")[0]);
 const [dueDate, setDueDate] = useState(initialData?.dueDate ?? "");
 const [errors, setErrors] = useState<Record<string, string>>({});

 const addLineItem = () => {
 setLineItems([...lineItems, { description: "", quantity: 1, unitPrice: 0 }]);
 };

 const removeLineItem = (index: number) => {
 setLineItems(lineItems.filter((_, i) => i !== index));
 };

 const updateLineItem = (index: number, field: string, value: string | number) => {
 const updated = lineItems.map((item, i) => (i === index ? { ...item, [field]: value } : item));
 setLineItems(updated);
 };

 const subtotal = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
 const taxAmount = subtotal * (taxRate / 100);
 const total = subtotal + taxAmount;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 setErrors({});

 const data: InvoiceInput = {
 clientId,
 projectId: projectId === "none" ? null : projectId,
 issueDate,
 dueDate,
 notes: notes || undefined,
 lineItems: lineItems.filter((item) => item.description.trim()),
 taxRate,
 };

 const result = invoiceSchema.safeParse(data);
 if (!result.success) {
 const fieldErrors: Record<string, string> = {};
 result.error.errors.forEach((err) => {
 const field = err.path[0] as string;
 fieldErrors[field] = err.message;
 });
 setErrors(fieldErrors);
 return;
 }

 onSubmit(result.data);
 };

 return (
 <form onSubmit={handleSubmit} className="space-y-6">
 <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
 {/* Client & Project */}
 <div className="space-y-4">
 <div>
 <Label htmlFor="clientId">Client *</Label>
 <Select value={clientId} onValueChange={setClientId}>
 <SelectTrigger>
 <SelectValue placeholder="Select client" />
 </SelectTrigger>
 <SelectContent>
 {clients.map((client) => (
 <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
 ))}
 </SelectContent>
 </Select>
 {errors.clientId && <p className="mt-1 text-xs text-red-600">{errors.clientId}</p>}
 </div>

 <div>
 <Label htmlFor="projectId">Project (Optional)</Label>
 <Select value={projectId} onValueChange={setProjectId}>
 <SelectTrigger>
 <SelectValue placeholder="Select project" />
 </SelectTrigger>
 <SelectContent>
 <SelectItem value="none">No project</SelectItem>
 {projects.map((project) => (
 <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>
 ))}
 </SelectContent>
 </Select>
 </div>
 </div>

 {/* Dates */}
 <div className="space-y-4">
 <div>
 <Label htmlFor="issueDate">Issue Date *</Label>
 <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} error={errors.issueDate} />
 </div>
 <div>
 <Label htmlFor="dueDate">Due Date *</Label>
 <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} error={errors.dueDate} />
 </div>
 </div>
 </div>

 {/* Line Items */}
 <Card>
 <CardHeader>
 <div className="flex items-center justify-between">
 <Label className="text-sm font-semibold">Line Items</Label>
 <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
 <Plus className="h-4 w-4" />
 Add Item
 </Button>
 </div>
 </CardHeader>
 <CardContent>
 <div className="space-y-3">
 {lineItems.map((item, index) => (
 <div key={index} className="grid grid-cols-12 gap-3 items-start">
 <div className="col-span-12 sm:col-span-5">
 <Input
 placeholder="Description"
 value={item.description}
 onChange={(e) => updateLineItem(index, "description", e.target.value)}
 className="text-sm"
 />
 </div>
 <div className="col-span-4 sm:col-span-2">
 <Input
 type="number"
 placeholder="Qty"
 value={item.quantity}
 onChange={(e) => updateLineItem(index, "quantity", parseFloat(e.target.value) || 0)}
 min="0.01"
 step="0.01"
 className="text-sm"
 />
 </div>
 <div className="col-span-4 sm:col-span-2">
 <Input
 type="number"
 placeholder="Price"
 value={item.unitPrice}
 onChange={(e) => updateLineItem(index, "unitPrice", parseFloat(e.target.value) || 0)}
 min="0"
 step="0.01"
 className="text-sm"
 />
 </div>
 <div className="col-span-3 sm:col-span-2 flex items-center">
 <span className="font-mono text-sm font-medium text-gray-900 dark:text-gray-100">
 {formatCurrency(item.quantity * item.unitPrice)}
 </span>
 </div>
 <div className="col-span-1 flex items-center">
 {lineItems.length > 1 && (
 <Button type="button" variant="ghost" size="icon-sm" onClick={() => removeLineItem(index)} className="text-red-600 hover:text-red-700">
 <Trash2 className="h-4 w-4" />
 </Button>
 )}
 </div>
 </div>
 ))}
 </div>
 </CardContent>
 </Card>

 {/* Totals */}
 <Card>
 <CardContent className="p-6">
 <div className="space-y-3 max-w-sm ml-auto">
 <div className="flex items-center justify-between text-sm">
 <span className="text-gray-500 dark:text-gray-400">Subtotal</span>
 <span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(subtotal)}</span>
 </div>
 <div className="flex items-center justify-between text-sm">
 <Label htmlFor="taxRate" className="text-gray-500 dark:text-gray-400">Tax Rate (%)</Label>
 <div className="flex items-center gap-2">
 <Input id="taxRate" type="number" value={taxRate} onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)} className="w-20 text-sm text-right" min="0" max="100" />
 <span className="text-sm text-gray-600 dark:text-gray-300">= {formatCurrency(taxAmount)}</span>
 </div>
 </div>
 <div className="flex items-center justify-between border-t border-gray-200 pt-3 text-base font-bold dark:border-gray-700">
 <span className="text-gray-900 dark:text-gray-100">Total</span>
 <span className="text-gray-900 dark:text-gray-100">{formatCurrency(total)}</span>
 </div>
 </div>
 </CardContent>
 </Card>

 {/* Notes */}
 <div>
 <Label htmlFor="notes">Notes (Optional)</Label>
 <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Payment terms, notes, etc." rows={3} />
 </div>

 {/* Actions */}
 <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-6 dark:border-gray-700">
 <Button type="button" variant="outline">Save Draft</Button>
 <Button type="submit" loading={loading}>{submitLabel}</Button>
 </div>
 </form>
 );
}
