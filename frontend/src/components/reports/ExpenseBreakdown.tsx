"use client";

import { DoughnutChart, DoughnutCell, DoughnutLabel } from "@/components/shared/DoughnutChart";
import { formatCurrency } from "@/lib/utils";

interface ExpenseBreakdownProps {
 data: { category: string; amount: number; percentage: number; color: string }[];
 total: number;
 loading?: boolean;
}

const COLORS = ["#6366F1", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#3B82F6"];

export function ExpenseBreakdown({ data, total, loading }: ExpenseBreakdownProps) {
 if (loading) {
 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4 h-6 w-40 rounded bg-gray-200 animate-pulse dark:bg-gray-700" />
 <div className="h-72 rounded-lg bg-gray-200 animate-pulse dark:bg-gray-700" />
 </div>
 );
 }

 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Expense Breakdown</h3>
 <p className="text-sm text-gray-500 dark:text-gray-400">Spending by category</p>

 <div className="mt-4 h-72">
 <DoughnutChart data={data.map(d => ({ name: d.category, value: d.amount, color: d.color }))} />
 </div>

 <div className="mt-4 space-y-2">
 {data.map((item, index) => (
 <div key={item.category} className="flex items-center justify-between text-sm">
 <div className="flex items-center gap-2">
 <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color || COLORS[index % COLORS.length] }} />
 <span className="text-gray-700 dark:text-gray-300">{item.category}</span>
 </div>
 <div className="flex items-center gap-2">
 <span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(item.amount)}</span>
 <span className="text-xs text-gray-500 dark:text-gray-400">({item.percentage.toFixed(1)}%)</span>
 </div>
 </div>
 ))}
 </div>
 </div>
 );
}
