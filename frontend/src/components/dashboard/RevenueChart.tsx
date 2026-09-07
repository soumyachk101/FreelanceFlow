"use client";

import { useMemo } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { formatCurrency } from "@/lib/utils";

interface RevenueChartProps {
 data: {
 month: string;
 revenue: number;
 expenses: number;
 }[];
}

export function RevenueChart({ data }: RevenueChartProps) {
 const totalRevenue = useMemo(() => data.reduce((sum, d) => sum + d.revenue, 0), [data]);
 const totalExpenses = useMemo(() => data.reduce((sum, d) => sum + d.expenses, 0), [data]);

 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4">
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Revenue vs Expenses</h3>
 <p className="text-sm text-gray-500 dark:text-gray-400">Monthly overview</p>
 </div>
 <ResponsiveContainer width="100%" height={300}>
 <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
 <defs>
 <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
 <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
 <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
 </linearGradient>
 <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
 <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
 <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
 </linearGradient>
 </defs>
 <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" className="dark:stroke-gray-700" />
 <XAxis
 dataKey="month"
 tick={{ fontSize: 12, fill: "#6B7280" }}
 tickLine={false}
 axisLine={{ stroke: "#E5E7EB" }}
 className="dark:stroke-gray-600"
 />
 <YAxis
 tick={{ fontSize: 12, fill: "#6B7280" }}
 tickLine={false}
 axisLine={false}
 tickFormatter={(value) => `$${value / 1000}k`}
 className="dark:stroke-gray-600"
 />
 <Tooltip
 formatter={(value: number) => [formatCurrency(value), undefined]}
 labelStyle={{ fontWeight: 600 }}
 contentStyle={{ borderRadius: 8, border: "1px solid #E5E7EB", backgroundColor: "#fff", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
 />
 <Line
 type="monotone"
 dataKey="revenue"
 stroke="#6366F1"
 strokeWidth={2}
 dot={{ fill: "#6366F1", r: 4 }}
 activeDot={{ r: 6, stroke: "#6366F1", strokeWidth: 2 }}
 fill="url(#colorRevenue)"
 />
 <Line
 type="monotone"
 dataKey="expenses"
 stroke="#EF4444"
 strokeWidth={2}
 dot={{ fill: "#EF4444", r: 4 }}
 activeDot={{ r: 6, stroke: "#EF4444", strokeWidth: 2 }}
 fill="url(#colorExpenses)"
 />
 </LineChart>
 </ResponsiveContainer>
 <div className="mt-4 flex items-center justify-center gap-6">
 <div className="flex items-center gap-2">
 <div className="h-3 w-3 rounded-full bg-primary-600" />
 <span className="text-sm text-gray-600 dark:text-gray-400">
 Revenue: {formatCurrency(totalRevenue)}
 </span>
 </div>
 <div className="flex items-center gap-2">
 <div className="h-3 w-3 rounded-full bg-red-500" />
 <span className="text-sm text-gray-600 dark:text-gray-400">
 Expenses: {formatCurrency(totalExpenses)}
 </span>
 </div>
 </div>
 </div>
 );
}
