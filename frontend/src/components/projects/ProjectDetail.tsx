"use client";

import Link from "next/link";
import { Calendar, Clock, DollarSign, FileText, MoreVertical, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { EmptyState } from "@/components/shared/EmptyState";

interface ProjectDetailProps {
 project: {
 id: string;
 name: string;
 client: string;
 description?: string;
 status: string;
 budget?: number;
 hourlyRate?: number;
 totalInvoiced: number;
 totalPaid: number;
 progress: number;
 startDate?: string;
 endDate?: string;
 };
 timeEntries: {
 id: string;
 description: string;
 date: string;
 duration: number;
 billable: boolean;
 }[];
 invoices: {
 id: string;
 number: string;
 amount: number;
 status: string;
 dueDate: string;
 }[];
}

export function ProjectDetail({ project, timeEntries, invoices }: ProjectDetailProps) {
 const totalHours = timeEntries.reduce((sum, e) => sum + e.duration, 0);

 return (
 <div className="space-y-6">
 {/* Stats Cards */}
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
 <Card>
 <CardContent className="p-4">
 <div className="flex items-center gap-3">
 <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
 <DollarSign className="h-5 w-5" />
 </div>
 <div>
 <p className="text-xs text-gray-500 dark:text-gray-400">Total Invoiced</p>
 <p className="font-mono text-lg font-bold text-gray-900 dark:text-gray-100">{formatCurrency(project.totalInvoiced)}</p>
 </div>
 </div>
 </CardContent>
 </Card>
 <Card>
 <CardContent className="p-4">
 <div className="flex items-center gap-3">
 <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400">
 <DollarSign className="h-5 w-5" />
 </div>
 <div>
 <p className="text-xs text-gray-500 dark:text-gray-400">Total Paid</p>
 <p className="font-mono text-lg font-bold text-gray-900 dark:text-gray-100">{formatCurrency(project.totalPaid)}</p>
 </div>
 </div>
 </CardContent>
 </Card>
 <Card>
 <CardContent className="p-4">
 <div className="flex items-center gap-3">
 <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
 <Clock className="h-5 w-5" />
 </div>
 <div>
 <p className="text-xs text-gray-500 dark:text-gray-400">Total Hours</p>
 <p className="font-mono text-lg font-bold text-gray-900 dark:text-gray-100">{totalHours.toFixed(1)}h</p>
 </div>
 </div>
 </CardContent>
 </Card>
 <Card>
 <CardContent className="p-4">
 <div className="flex items-center gap-3">
 <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
 <FileText className="h-5 w-5" />
 </div>
 <div>
 <p className="text-xs text-gray-500 dark:text-gray-400">Invoices</p>
 <p className="font-mono text-lg font-bold text-gray-900 dark:text-gray-100">{invoices.length}</p>
 </div>
 </div>
 </CardContent>
 </Card>
 </div>

 <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
 {/* Project Info */}
 <div className="lg:col-span-2 space-y-6">
 <Card>
 <CardHeader>
 <div className="flex items-start justify-between">
 <div>
 <CardTitle>Project Details</CardTitle>
 <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{project.client}</p>
 </div>
 <Badge variant={project.status === "active" ? "success" : "secondary"}>
 {project.status}
 </Badge>
 </div>
 </CardHeader>
 <CardContent className="space-y-4">
 {project.description && (
 <p className="text-sm text-gray-600 dark:text-gray-300">{project.description}</p>
 )}
 <div className="grid grid-cols-2 gap-4 text-sm">
 {project.budget && (
 <div>
 <p className="text-xs text-gray-500 dark:text-gray-400">Budget</p>
 <p className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(project.budget)}</p>
 </div>
 )}
 {project.hourlyRate && (
 <div>
 <p className="text-xs text-gray-500 dark:text-gray-400">Hourly Rate</p>
 <p className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(project.hourlyRate)}</p>
 </div>
 )}
 {project.startDate && (
 <div>
 <p className="text-xs text-gray-500 dark:text-gray-400">Start Date</p>
 <p className="font-medium text-gray-900 dark:text-gray-100">{formatDate(project.startDate)}</p>
 </div>
 )}
 {project.endDate && (
 <div>
 <p className="text-xs text-gray-500 dark:text-gray-400">End Date</p>
 <p className="font-medium text-gray-900 dark:text-gray-100">{formatDate(project.endDate)}</p>
 </div>
 )}
 </div>
 </CardContent>
 </Card>

 {/* Time Entries */}
 <Card>
 <CardHeader>
 <div className="flex items-center justify-between">
 <CardTitle>Time Entries</CardTitle>
 <Button size="sm" variant="outline">
 <Plus className="h-4 w-4" />
 Add Time
 </Button>
 </div>
 </CardHeader>
 <CardContent>
 {timeEntries.length === 0 ? (
 <EmptyState
 icon={<Clock className="h-6 w-6 text-gray-400" />}
 title="No time entries"
 description="Track your hours worked on this project"
 />
 ) : (
 <div className="space-y-3">
 {timeEntries.map((entry) => (
 <div key={entry.id} className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0 dark:border-gray-700">
 <div>
 <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{entry.description || "Work session"}</p>
 <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(entry.date)}</p>
 </div>
 <div className="text-right">
 <p className="font-mono text-sm font-medium text-gray-900 dark:text-gray-100">{entry.duration.toFixed(1)}h</p>
 {entry.billable && <Badge variant="info" className="text-xs">Billable</Badge>}
 </div>
 </div>
 ))}
 </div>
 )}
 </CardContent>
 </Card>
 </div>

 {/* Invoices Sidebar */}
 <div className="space-y-6">
 <Card>
 <CardHeader>
 <div className="flex items-center justify-between">
 <CardTitle>Invoices</CardTitle>
 <Button size="sm" asChild variant="outline">
 <Link href={`/app/invoices/new?projectId=${project.id}`}>
 <Plus className="h-4 w-4" />
 New
 </Link>
 </Button>
 </div>
 </CardHeader>
 <CardContent>
 {invoices.length === 0 ? (
 <EmptyState
 icon={<FileText className="h-6 w-6 text-gray-400" />}
 title="No invoices yet"
 />
 ) : (
 <div className="space-y-3">
 {invoices.map((invoice) => (
 <Link
 key={invoice.id}
 href={`/app/invoices/${invoice.id}`}
 className="flex items-center justify-between rounded-lg border border-gray-100 p-3 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50"
 >
 <div>
 <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{invoice.number}</p>
 <p className="text-xs text-gray-500 dark:text-gray-400">Due {formatDate(invoice.dueDate)}</p>
 </div>
 <div className="text-right">
 <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(invoice.amount)}</p>
 <Badge variant={invoice.status === "paid" ? "success" : "secondary"} className="text-xs">
 {invoice.status}
 </Badge>
 </div>
 </Link>
 ))}
 </div>
 )}
 </CardContent>
 </Card>
 </div>
 </div>
 </div>
 );
}
