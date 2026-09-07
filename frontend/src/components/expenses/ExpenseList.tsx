"use client";

import { useState } from "react";
import { Plus, MoreHorizontal, Receipt, Trash2, Edit } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExpenseForm } from "./ExpenseForm";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { SearchInput } from "@/components/shared/SearchInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Expense {
 id: string;
 category: string;
 amount: number;
 currency: string;
 date: string;
 description: string;
 project?: string;
}

interface ExpenseListProps {
 expenses: Expense[];
 loading?: boolean;
 onCreate?: () => void;
 onEdit?: (expense: Expense) => void;
 onDelete?: (id: string) => void;
}

const categoryColors: Record<string, string> = {
 supplies: "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
 travel: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400",
 software: "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400",
 meals: "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400",
 equipment: "bg-pink-100 text-pink-700 dark:bg-pink-900/20 dark:text-pink-400",
 other: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
};

export function ExpenseList({ expenses, loading, onCreate, onEdit, onDelete }: ExpenseListProps) {
 const [search, setSearch] = useState("");
 const [categoryFilter, setCategoryFilter] = useState("all");
 const [expenseFormOpen, setExpenseFormOpen] = useState(false);
 const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
 const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; expenseId: string | null }>({ open: false, expenseId: null });

 const categories = Array.from(new Set(expenses.map((e) => e.category)));

 const filtered = expenses.filter((e) => {
 if (search && !e.description.toLowerCase().includes(search.toLowerCase()) && !e.category.toLowerCase().includes(search.toLowerCase())) return false;
 if (categoryFilter !== "all" && e.category !== categoryFilter) return false;
 return true;
 });

 const handleEdit = (expense: Expense) => {
 setEditingExpense(expense);
 setExpenseFormOpen(true);
 };

 const handleDelete = () => {
 if (deleteDialog.expenseId) {
 onDelete?.(deleteDialog.expenseId);
 setDeleteDialog({ open: false, expenseId: null });
 }
 };

 return (
 <div className="space-y-4">
 <div className="flex items-center gap-3">
 <div className="flex-1 max-w-md">
 <SearchInput value={search} onChange={setSearch} placeholder="Search expenses..." />
 </div>
 <select
 value={categoryFilter}
 onChange={(e) => setCategoryFilter(e.target.value)}
 className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
 >
 <option value="all">All Categories</option>
 {categories.map((cat) => (
 <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
 ))}
 </select>
 <Button onClick={() => { setEditingExpense(null); setExpenseFormOpen(true); }}>
 <Plus className="h-4 w-4" />
 Add Expense
 </Button>
 </div>

 <Card>
 <CardContent className="p-0">
 {loading ? (
 <div className="space-y-0">
 {[1, 2, 3].map((i) => (
 <div key={i} className="flex items-center gap-4 border-b border-gray-100 p-4 animate-pulse dark:border-gray-700 last:border-0">
 <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
 <div className="flex-1">
 <div className="h-4 w-48 rounded bg-gray-200 dark:bg-gray-700" />
 <div className="mt-1 h-3 w-32 rounded bg-gray-200 dark:bg-gray-700" />
 </div>
 <div className="h-5 w-20 rounded bg-gray-200 dark:bg-gray-700" />
 </div>
 ))}
 </div>
 ) : filtered.length === 0 ? (
 <EmptyState
 icon={<Receipt className="h-8 w-8 text-gray-400" />}
 title="No expenses found"
 description="Add your first expense or adjust your filters"
 />
 ) : (
 <div className="divide-y divide-gray-100 dark:divide-gray-700">
 {filtered.map((expense) => (
 <div key={expense.id} className="flex items-center gap-4 p-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50">
 <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
 <Receipt className="h-5 w-5 text-gray-600 dark:text-gray-400" />
 </div>
 <div className="flex-1 min-w-0">
 <div className="flex items-center gap-2">
 <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{expense.description}</p>
 <Badge variant="secondary" className="text-xs">{categoryColors[expense.category] || categoryColors.other}>
 {expense.category}
 </Badge>
 </div>
 <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(expense.date)} {expense.project && `· ${expense.project}`}</p>
 </div>
 <p className="font-mono text-sm font-semibold text-gray-900 dark:text-gray-100">
 {formatCurrency(expense.amount, expense.currency)}
 </p>
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button variant="ghost" size="icon-sm">
 <MoreHorizontal className="h-4 w-4" />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end">
 <DropdownMenuItem onClick={() => handleEdit(expense)}>
 <Edit className="h-4 w-4" />
 Edit
 </DropdownMenuItem>
 <DropdownMenuItem onClick={() => setDeleteDialog({ open: true, expenseId: expense.id })} className="text-red-600">
 <Trash2 className="h-4 w-4" />
 Delete
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 </div>
 ))}
 </div>
 )}
 </CardContent>
 </Card>

 <ExpenseForm
 open={expenseFormOpen}
 onOpenChange={setExpenseFormOpen}
 expense={editingExpense}
 onSubmit={() => setExpenseFormOpen(false)}
 categories={categories}
 />

 <ConfirmDialog
 open={deleteDialog.open}
 onOpenChange={(open) => setDeleteDialog({ open, expenseId: null })}
 title="Delete Expense"
 description="Are you sure you want to delete this expense? This action cannot be undone."
 confirmText="Delete"
 variant="destructive"
 onConfirm={handleDelete}
 />
 </div>
 );
}
