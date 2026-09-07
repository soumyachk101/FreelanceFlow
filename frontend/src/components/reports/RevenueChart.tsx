"use client";

import { useMemo } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { formatCurrency } from "@/lib/utils";

interface RevenueChartProps {
 data: { month: string; revenue: number; expenses: number; profit: number }[];
}

export function RevenueChart({ data }: RevenueChartProps) {
 const totalRevenue = useMemo(() => data.reduce((sum, d) => sum + d.revenue, 0), [data]);
 const totalProfit = useMemo(() => data.reduce((sum, d) => sum + d.profit, 0), [data]);

 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4">
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Revenue Overview</h3>
 <p className="text-sm text-gray-500 dark:text-gray-400">Track your income and profit margins</p>
 </div>

 <div className="mb-6 grid grid-cols-2 gap-4">
 <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
 <p className="text-xs text-gray-500 dark:text-gray-400">Total Revenue</p>
 <p className="font-mono text-xl font-bold text-gray-900 dark:text-gray-100">{formatCurrency(totalRevenue)}</p>
 </div>
 <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
 <p className="text-xs text-gray-500 dark:text-gray-400">Net Profit</p>
 <p className="font-mono text-xl font-bold text-green-600 dark:text-green-400">{formatCurrency(totalProfit)}</p>
 </div>
 </div>

 <ResponsiveContainer width="100%" height={300}>
 <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
 <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
 <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#6B7280" }} tickLine={false} axisLine={{ stroke: "#E5E7EB" }} />
 <YAxis tick={{ fontSize: 12, fill: "#6B7280" }} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value / 1000}k`} />
 <Tooltip formatter={(value: number) => [formatCurrency(value), undefined]} />
 <Line type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2} dot={{ r: 4 }} />
 <Line type="monotone" dataKey="profit" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} />
 </LineChart>
 </ResponsiveContainer>

 <div className="mt-4 flex items-center justify-center gap-6">
 <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-primary-600" /><span className="text-sm text-gray-600 dark:text-gray-400">Revenue</span></div>
 <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-green-500" /><span className="text-sm text-gray-600 dark:text-gray-400">Profit</span></div>
 </div>
 </div>
 );
}
