"use client";

import { FileText, DollarSign, Clock, CheckCircle, AlertTriangle, Plus } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ActivityFeedProps {
 activities: {
 id: string;
 type: "invoice_created" | "payment_received" | "expense_added" | "project_updated" | "client_added";
 title: string;
 description: string;
 timestamp: string;
 amount?: number;
 }[];
 loading?: boolean;
}

const iconMap: Record<string, React.ReactNode> = {
 invoice_created: <FileText className="h-4 w-4" />,
 payment_received: <DollarSign className="h-4 w-4" />,
 expense_added: <Clock className="h-4 w-4" />,
 project_updated: <CheckCircle className="h-4 w-4" />,
 client_added: <Plus className="h-4 w-4" />,
};

const colorMap: Record<string, string> = {
 invoice_created: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400",
 payment_received: "bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400",
 expense_added: "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400",
 project_updated: "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400",
 client_added: "bg-pink-50 text-pink-600 dark:bg-pink-900/20 dark:text-pink-400",
};

export function ActivityFeed({ activities, loading }: ActivityFeedProps) {
 if (loading) {
 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Activity</h3>
 <div className="space-y-4">
 {[1, 2, 3, 4].map((i) => (
 <div key={i} className="flex gap-3 animate-pulse">
 <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700" />
 <div className="flex-1">
 <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
 <div className="mt-1 h-3 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
 </div>
 </div>
 ))}
 </div>
 </div>
 );
 }

 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Activity</h3>
 <div className="space-y-4">
 {activities.length === 0 ? (
 <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">No recent activity</p>
 ) : (
 activities.map((activity) => (
 <div key={activity.id} className="flex gap-3">
 <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", colorMap[activity.type] || "bg-gray-100 text-gray-600")}>
 {iconMap[activity.type] || <FileText className="h-4 w-4" />}
 </div>
 <div className="flex-1 min-w-0">
 <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{activity.title}</p>
 <p className="text-xs text-gray-500 dark:text-gray-400">{activity.description}</p>
 {activity.amount && (
 <p className="mt-0.5 text-xs font-medium text-green-600 dark:text-green-400">{formatCurrency(activity.amount)}</p>
 )}
 <p className="mt-0.5 text-xs text-gray-400">{formatDate(activity.timestamp)}</p>
 </div>
 </div>
 ))
 )}
 </div>
 </div>
 );
}
