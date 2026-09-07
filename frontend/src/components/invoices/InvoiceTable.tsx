"use client";

import Link from "next/link";
import { MoreVertical, Eye, Send, Printer, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";
import { formatCurrency, formatDate } from "@/lib/utils";

interface Invoice {
 id: string;
 number: string;
 client: string;
 project?: string;
 issueDate: string;
 dueDate: string;
 amount: number;
 status: string;
}

interface InvoiceTableProps {
 invoices: Invoice[];
 loading?: boolean;
}

export function InvoiceTable({ invoices, loading }: InvoiceTableProps) {
 if (loading) {
 return (
 <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 overflow-hidden">
 <div className="overflow-x-auto">
 <table className="w-full">
 <thead>
 <tr className="border-b border-gray-200 dark:border-gray-700">
 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">Invoice</th>
 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">Client</th>
 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">Issue Date</th>
 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">Due Date</th>
 <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">Amount</th>
 <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400">Status</th>
 <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">Actions</th>
 </tr>
 </thead>
 <tbody>
 {[1, 2, 3, 4, 5].map((i) => (
 <tr key={i} className="border-b border-gray-100 dark:border-gray-700/50 animate-pulse">
 <td className="px-4 py-3"><div className="h-4 w-24 rounded bg-gray-200 dark:bg-gray-700" /></td>
 <td className="px-4 py-3"><div className="h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" /></td>
 <td className="px-4 py-3"><div className="h-4 w-24 rounded bg-gray-200 dark:bg-gray-700" /></td>
 <td className="px-4 py-3"><div className="h-4 w-24 rounded bg-gray-200 dark:bg-gray-700" /></td>
 <td className="px-4 py-3"><div className="ml-auto h-4 w-20 rounded bg-gray-200 dark:bg-gray-700" /></td>
 <td className="px-4 py-3"><div className="mx-auto h-5 w-16 rounded-full bg-gray-200 dark:bg-gray-700" /></td>
 <td className="px-4 py-3"><div className="ml-auto h-8 w-8 rounded bg-gray-200 dark:bg-gray-700" /></td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 );
 }

 if (invoices.length === 0) {
 return (
 <div className="rounded-xl border border-gray-200 bg-white p-12 dark:border-gray-700 dark:bg-gray-800 text-center">
 <p className="text-sm text-gray-500 dark:text-gray-400">No invoices found matching your criteria</p>
 </div>
 );
 }

 return (
 <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 overflow-hidden">
 <div className="overflow-x-auto">
 <table className="w-full">
 <thead>
 <tr className="border-b border-gray-200 dark:border-gray-700">
 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">Invoice</th>
 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">Client</th>
 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">Issue Date</th>
 <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">Due Date</th>
 <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">Amount</th>
 <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400">Status</th>
 <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400">Actions</th>
 </tr>
 </thead>
 <tbody>
 {invoices.map((invoice) => (
 <tr key={invoice.id} className="border-b border-gray-100 transition-colors hover:bg-gray-50/50 dark:border-gray-700/50 dark:hover:bg-gray-800/50">
 <td className="px-4 py-3">
 <Link href={`/app/invoices/${invoice.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">
 {invoice.number}
 </Link>
 </td>
 <td className="px-4 py-3">
 <div>
 <p className="text-sm text-gray-900 dark:text-gray-100">{invoice.client}</p>
 {invoice.project && <p className="text-xs text-gray-500 dark:text-gray-400">{invoice.project}</p>}
 </div>
 </td>
 <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{formatDate(invoice.issueDate)}</td>
 <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{formatDate(invoice.dueDate)}</td>
 <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-gray-900 dark:text-gray-100">
 {formatCurrency(invoice.amount)}
 </td>
 <td className="px-4 py-3 text-center">
 <InvoiceStatusBadge status={invoice.status} />
 </td>
 <td className="px-4 py-3">
 <div className="flex items-center justify-end gap-1">
 <Button variant="ghost" size="icon-sm" asChild>
 <Link href={`/app/invoices/${invoice.id}`}>
 <Eye className="h-4 w-4" />
 </Link>
 </Button>
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button variant="ghost" size="icon-sm">
 <MoreVertical className="h-4 w-4" />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end">
 <DropdownMenuItem>
 <Eye className="h-4 w-4" />
 View
 </DropdownMenuItem>
 <DropdownMenuItem>
 <Send className="h-4 w-4" />
 Send
 </DropdownMenuItem>
 <DropdownMenuItem>
 <Printer className="h-4 w-4" />
 Print
 </DropdownMenuItem>
 {invoice.status !== "paid" && (
 <DropdownMenuItem>
 <CheckCircle className="h-4 w-4" />
 Mark Paid
 </DropdownMenuItem>
 )}
 </DropdownMenuContent>
 </DropdownMenu>
 </div>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 );
}
