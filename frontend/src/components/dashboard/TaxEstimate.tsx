"use client";

import { TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface TaxEstimateProps {
 estimatedTax: number;
 effectiveRate: number;
 taxType?: string;
}

export function TaxEstimate({ estimatedTax, effectiveRate, taxType = "Estimated" }: TaxEstimateProps) {
 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4 flex items-center justify-between">
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Tax Estimate</h3>
 <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
 <TrendingUp className="h-5 w-5" />
 </div>
 </div>
 <div className="space-y-4">
 <div>
 <p className="text-sm text-gray-500 dark:text-gray-400">{taxType} Tax Liability</p>
 <p className="mt-1 font-mono text-3xl font-bold text-gray-900 dark:text-gray-100">{formatCurrency(estimatedTax)}</p>
 </div>
 <div className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50">
 <span className="text-sm text-gray-600 dark:text-gray-400">Effective Tax Rate</span>
 <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{effectiveRate}%</span>
 </div>
 <p className="text-xs text-gray-500 dark:text-gray-400">
 * Estimate based on current year-to-date income. Consult a tax professional for accurate calculations.
 </p>
 </div>
 </div>
 );
}
