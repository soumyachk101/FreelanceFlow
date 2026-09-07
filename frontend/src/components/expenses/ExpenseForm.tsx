"use client";

import { useEffect, useState } from "react";
import { X, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/utils";

interface Expense {
 id: string;
 category: string;
 amount: number;
 currency: string;
 date: string;
 description: string;
 projectId?: string | null;
 receiptUrl?: string | null;
}

interface ExpenseFormProps {
 open: boolean;
 onOpenChange: (open: boolean) => void;
 expense?: Expense | null;
 categories: string[];
 projects?: { id: string; name: string }[];
 onSubmit: () => void;
}

export function ExpenseForm({ open, onOpenChange, expense, categories, projects = [], onSubmit }: ExpenseFormProps) {
 const [category, setCategory] = useState(expense?.category || "");
 const [amount, setAmount] = useState(expense?.amount?.toString() || "");
 const [date, setDate] = useState(expense?.date || new Date().toISOString().split("T")[0]);
 const [description, setDescription] = useState(expense?.description || "");
 const [projectId, setProjectId] = useState(expense?.projectId || "none");
 const [customCategory, setCustomCategory] = useState("");
 const [errors, setErrors] = useState<Record<string, string>>({});
 const [receiptFile, setReceiptFile] = useState<File | null>(null);
 const [useCustomCategory, setUseCustomCategory] = useState(false);

 useEffect(() => {
 if (open) {
 setCategory(expense?.category || "");
 setAmount(expense?.amount?.toString() || "");
 setDate(expense?.date || new Date().toISOString().split("T")[0]);
 setDescription(expense?.description || "");
 setProjectId(expense?.projectId || "none");
 setUseCustomCategory(false);
 setErrors({});
 }
 }, [open, expense]);

 if (!open) return null;

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 setErrors({});
 const finalCategory = useCustomCategory ? customCategory : category;

 if (!finalCategory.trim()) {
 setErrors({ category: "Category is required" });
 return;
 }
 if (!parseFloat(amount)) {
 setErrors({ amount: "Amount must be greater than 0" });
 return;
 }

 onSubmit();
 onOpenChange(false);
 };

 const subtotal = parseFloat(amount) || 0;

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
 <div className="w-full max-w-lg rounded-xl bg-white shadow-xl dark:bg-gray-800 max-h-[90vh] overflow-y-auto">
 <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-gray-700">
 <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{expense ? "Edit Expense" : "Add Expense"}</h2>
 <button onClick={() => onOpenChange(false)} className="text-gray-400 hover:text-gray-600">
 <X className="h-5 w-5" />
 </button>
 </div>
 <form onSubmit={handleSubmit} className="space-y-4 p-6">
 <div className="grid grid-cols-2 gap-4">
 <div>
 <Label htmlFor="amount">Amount *</Label>
 <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" step="0.01" min="0.01" error={errors.amount} />
 </div>
 <div>
 <Label htmlFor="date">Date *</Label>
 <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={errors.date} />
 </div>
 </div>

 <div>
 <Label htmlFor="category">Category *</Label>
 {useCustomCategory ? (
 <div className="flex gap-2">
 <Input value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} placeholder="Enter category name" />
 <Button type="button" variant="outline" size="sm" onClick={() => { setUseCustomCategory(false); setCategory(""); }}>Cancel</Button>
 </div>
 ) : (
 <Select value={category} onValueChange={(value) => {
 if (value === "custom") {
 setUseCustomCategory(true);
 setCategory("");
 } else {
 setCategory(value);
 }
 }}>
 <SelectTrigger>
 <SelectValue placeholder="Select category" />
 </SelectTrigger>
 <SelectContent>
 {categories.map((cat) => (
 <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>
 ))}
 <SelectItem value="custom">+ Custom Category</SelectItem>
 </SelectContent>
 </Select>
 )}
 {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
 </div>

 <div>
 <Label htmlFor="description">Description</Label>
 <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What was this expense for?" rows={2} />
 </div>

 {projects.length > 0 && (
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
 )}

 <div>
 <Label htmlFor="receipt">Receipt</Label>
 <div className="mt-1 flex items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 dark:border-gray-600">
 <div className="text-center">
 <Upload className="mx-auto h-8 w-8 text-gray-400" />
 <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Drop a file or click to upload</p>
 <input id="receipt" type="file" accept="image/*,.pdf" onChange={(e) => setReceiptFile(e.target.files?.[0] || null)} className="hidden" />
 <Button type="button" variant="secondary" size="sm" className="mt-2" onClick={() => document.getElementById("receipt")?.click()}>
 Choose File
 </Button>
 {receiptFile && <p className="mt-1 text-xs text-green-600">{receiptFile.name}</p>}
 </div>
 </div>
 </div>

 <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
 <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Amount</span>
 <span className="font-mono text-lg font-bold text-gray-900 dark:text-gray-100">{formatCurrency(subtotal)}</span>
 </div>

 <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
 <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
 <Button type="submit">{expense ? "Update" : "Add Expense"}</Button>
 </div>
 </form>
 </div>
 </div>
 );
}
