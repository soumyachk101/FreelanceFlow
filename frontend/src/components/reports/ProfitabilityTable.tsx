"use client";

import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface ProfitabilityRow {
 name: string;
 revenue: number;
 expenses: number;
 profit: number;
 margin: number;
}

interface ProfitabilityTableProps {
 data: ProfitabilityRow[];
 loading?: boolean;
}

export function ProfitabilityTable({ data, loading }: ProfitabilityTableProps) {
 if (loading) {
 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4 h-6 w-48 rounded bg-gray-200 animate-pulse dark:bg-gray-700" />
 <div className="space-y-3">
 {[1, 2, 3, 4].map((i) => (
 <div key={i} className="h-12 rounded bg-gray-200 animate-pulse dark:bg-gray-700" />
 ))}
 </div>
 </div>
 );
 }

 return (
 <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <div className="overflow-x-auto">
 <table className="w-full">
 <thead>
 <tr className="border-b border-gray-200 dark:border-gray-700">
 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">Project</th>
 <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">Revenue</th>
 <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">Expenses</th>
 <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">Profit</th>
 <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">Margin</th>
 </tr>
 </thead>
 <tbody>
 {data.length === 0 ? (
 <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">No profitability data available</td></tr>
 ) : (
 data.map((row) => (
 <tr key={row.name} className="border-b border-gray-100 last:border-0 transition-colors hover:bg-gray-50/50 dark:border-gray-700/50 dark:hover:bg-gray-800/50">
 <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{row.name}</td>
 <td className="px-4 py-3 text-right font-mono text-sm text-gray-900 dark:text-gray-100">{formatCurrency(row.revenue)}</td>
 <td className="px-4 py-3 text-right font-mono text-sm text-gray-600 dark:text-gray-300">{formatCurrency(row.expenses)}</td>
 <td className="px-4 py-3 text-right font-mono text-sm font-medium text-green-600 dark:text-green-400">{formatCurrency(row.profit)}</td>
 <td className="px-4 py-3 text-right">
 <Badge variant={row.margin >= 50 ? "success" : row.margin >= 25 ? "warning" : "danger"}>{row.margin.toFixed(1)}%</Badge>
 </td>
 </tr>
 ))
 )}
 </tbody>
 </table>
 </div>
 </div>
 );
}
