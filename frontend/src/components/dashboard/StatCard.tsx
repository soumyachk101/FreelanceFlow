import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface StatCardProps {
 label: string;
 value: string | number;
 change?: number;
 changeLabel?: string;
 icon?: ReactNode;
 trend?: "up" | "down" | "neutral";
 className?: string;
}

export function StatCard({ label, value, change, changeLabel, icon, trend, className }: StatCardProps) {
 return (
 <div className={cn("rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800", className)}>
 <div className="flex items-center justify-between">
 <div>
 <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
 <p className="mt-2 font-mono text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
 {change !== undefined && (
 <div className="mt-1 flex items-center gap-1">
 {trend === "up" ? (
 <ArrowUpRight className="h-4 w-4 text-green-500" />
 ) : trend === "down" ? (
 <ArrowDownRight className="h-4 w-4 text-red-500" />
 ) : null}
 <span
 className={cn(
 "text-xs font-medium",
 trend === "up" && "text-green-600",
 trend === "down" && "text-red-600",
 trend === "neutral" && "text-gray-500"
 )}
 >
 {change > 0 ? "+" : ""}{typeof change === "number" ? change.toFixed(1) : change}%
 </span>
 {changeLabel && <span className="text-xs text-gray-400">{changeLabel}</span>}
 </div>
 )}
 </div>
 {icon && (
 <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
 {icon}
 </div>
 )}
 </div>
 </div>
 );
}
