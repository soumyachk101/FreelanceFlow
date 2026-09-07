"use client";

import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { formatCurrency } from "@/lib/utils";

interface ExpenseSummaryProps {
 data: { category: string; amount: number; color: string }[];
 loading?: boolean;
}

const COLORS = ["#6366F1", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#3B82F6"];

export function ExpenseSummary({ data, loading }: ExpenseSummaryProps) {
 const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

 const total = data.reduce((sum, item) => sum + item.amount, 0);

 if (loading) {
 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4 h-6 w-40 rounded bg-gray-200 animate-pulse dark:bg-gray-700" />
 <div className="h-64 rounded-lg bg-gray-200 animate-pulse dark:bg-gray-700" />
 </div>
 );
 }

 if (!data.length) {
 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Expense Breakdown</h3>
 <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">No expenses to display</p>
 </div>
 );
 }

 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Expense Breakdown</h3>
 <p className="text-sm text-gray-500 dark:text-gray-400">By category</p>

 <div className="mt-4 h-72">
 <ResponsiveContainer width="100%" height="100%">
 <PieChart>
 <Pie
 data={data}
 cx="50%"
 cy="50%"
 innerRadius={60}
 outerRadius={100}
 paddingAngle={2}
 dataKey="amount"
 onMouseEnter={(_, index) => setSelectedIndex(index)}
 onMouseLeave={() => setSelectedIndex(null)}
 >
 {data.map((entry, index) => (
 <Cell key={entry.category} fill={entry.color || COLORS[index % COLORS.length]} stroke="none" opacity={selectedIndex === null || selectedIndex === index ? 0.9 : 0.3} />
 ))}
 </Pie>
 <Tooltip formatter={(value: number) => formatCurrency(value)} />
 <Legend />
 </PieChart>
 </ResponsiveContainer>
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
 <span className="text-xs text-gray-500 dark:text-gray-400">
 ({total > 0 ? ((item.amount / total) * 100).toFixed(1) : 0}%)
 </span>
 </div>
 </div>
 ))}
 </div>
 </div>
 );
}
