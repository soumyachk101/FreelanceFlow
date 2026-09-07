"use client";

import Link from "next/link";
import { Calendar, MoreVertical, Users } from "lucide-react";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ProjectCardProps {
 id: string;
 name: string;
 client: string;
 budget?: number;
 invoicedAmount: number;
 progress: number;
 status: "active" | "completed" | "on_hold" | "cancelled";
 startDate?: string;
 endDate?: string;
}

const statusVariant: Record<string, "default" | "success" | "warning" | "danger" | "secondary"> = {
 active: "success",
 completed: "info" as "default",
 on_hold: "warning",
 cancelled: "danger",
};

const statusLabel: Record<string, string> = {
 active: "Active",
 completed: "Completed",
 on_hold: "On Hold",
 cancelled: "Cancelled",
};

export function ProjectCard({
 id,
 name,
 client,
 budget,
 invoicedAmount,
 progress,
 status,
 startDate,
 endDate,
}: ProjectCardProps) {
 return (
 <div className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4 flex items-start justify-between">
 <div className="flex-1 min-w-0">
 <Link href={`/app/projects/${id}`}>
 <h3 className="truncate text-base font-semibold text-gray-900 hover:text-primary-600 dark:text-gray-100 dark:hover:text-primary-400">
 {name}
 </h3>
 </Link>
 <p className="mt-1 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
 <Users className="h-3.5 w-3.5" />
 {client}
 </p>
 </div>
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button variant="ghost" size="icon-sm" className="opacity-0 group-hover:opacity-100">
 <MoreVertical className="h-4 w-4" />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end">
 <DropdownMenuItem>Edit Project</DropdownMenuItem>
 <DropdownMenuItem>View Details</DropdownMenuItem>
 <DropdownMenuItem>Archive</DropdownMenuItem>
 <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 </div>

 {/* Progress */}
 <div className="mb-4">
 <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
 <span>Progress</span>
 <span className="font-medium">{progress}%</span>
 </div>
 <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
 <div
 className={cn(
 "h-full rounded-full transition-all",
 progress >= 100 ? "bg-green-500" : "bg-primary-600"
 )}
 style={{ width: `${Math.min(100, progress)}%` }}
 />
 </div>
 </div>

 {/* Stats */}
 <div className="space-y-2 border-t border-gray-100 pt-4 dark:border-gray-700">
 {budget !== undefined && (
 <div className="flex items-center justify-between text-sm">
 <span className="text-gray-500 dark:text-gray-400">Budget</span>
 <span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(budget)}</span>
 </div>
 )}
 <div className="flex items-center justify-between text-sm">
 <span className="text-gray-500 dark:text-gray-400">Invoiced</span>
 <span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(invoicedAmount)}</span>
 </div>
 {startDate && (
 <div className="flex items-center justify-between text-sm">
 <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
 <Calendar className="h-3.5 w-3.5" />
 {endDate ? `${formatDate(startDate)} - ${formatDate(endDate)}` : formatDate(startDate)}
 </span>
 </div>
 )}
 </div>

 {/* Status */}
 <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-700">
 <Badge variant={statusVariant[status]}>{statusLabel[status]}</Badge>
 <Link href={`/app/projects/${id}`} className="text-xs font-medium text-primary-600 hover:text-primary-700">
 View Details →
 </Link>
 </div>
 </div>
 );
}
