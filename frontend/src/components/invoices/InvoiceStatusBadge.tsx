import { cn, formatCurrency, formatDate } from "@/lib/utils";

interface InvoiceStatusBadgeProps {
 status: string;
 className?: string;
}

export function InvoiceStatusBadge({ status, className }: InvoiceStatusBadgeProps) {
 const variantMap: Record<string, string> = {
 draft: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
 sent: "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
 viewed: "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400",
 paid: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400",
 overdue: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
 cancelled: "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
 };

 const dotMap: Record<string, string> = {
 draft: "bg-gray-500",
 sent: "bg-blue-500",
 viewed: "bg-purple-500",
 paid: "bg-green-500",
 overdue: "bg-red-500",
 cancelled: "bg-gray-400",
 };

 return (
 <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", variantMap[status] || variantMap.draft, className)}>
 <span className={cn("h-1.5 w-1.5 rounded-full", dotMap[status] || dotMap.draft)} />
 {status.charAt(0).toUpperCase() + status.slice(1)}
 </span>
 );
}
