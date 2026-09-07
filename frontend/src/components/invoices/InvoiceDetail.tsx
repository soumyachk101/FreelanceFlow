"use client";

import { useState } from "react";
import { Mail, Printer, Download, Send, CheckCircle, Clock } from "lucide-react";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";
import { SendInvoiceDialog } from "./SendInvoiceDialog";

interface InvoiceDetailProps {
 invoice: {
 id: string;
 number: string;
 client: string;
 clientEmail: string;
 clientAddress: string;
 fromName: string;
 fromEmail: string;
 fromAddress: string;
 issueDate: string;
 dueDate: string;
 status: string;
 notes?: string;
 lineItems: {
 id: string;
 description: string;
 quantity: number;
 unitPrice: number;
 total: number;
 }[];
 subtotal: number;
 taxRate: number;
 taxAmount: number;
 total: number;
 amountPaid: number;
 amountDue: number;
 };
}

export function InvoiceDetail({ invoice }: InvoiceDetailProps) {
 const [sendDialogOpen, setSendDialogOpen] = useState(false);

 return (
 <div className="space-y-6">
 <div className="flex items-start justify-between">
 <div>
 <div className="flex items-center gap-3">
 <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Invoice {invoice.number}</h2>
 <InvoiceStatusBadge status={invoice.status} />
 </div>
 <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Created {formatDate(invoice.issueDate)}</p>
 </div>
 <div className="flex items-center gap-2">
 <Button variant="outline" size="sm">
 <Printer className="h-4 w-4" />
 Print
 </Button>
 <Button variant="outline" size="sm">
 <Download className="h-4 w-4" />
 PDF
 </Button>
 <Button size="sm" onClick={() => setSendDialogOpen(true)}>
 <Send className="h-4 w-4" />
 Send
 </Button>
 </div>
 </div>

 <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
 {/* Invoice Details */}
 <div className="lg:col-span-2 space-y-6">
 {/* From / To */}
 <Card>
 <CardContent className="p-6">
 <div className="grid grid-cols-2 gap-6">
 <div>
 <Label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">From</Label>
 <p className="mt-1 text-sm font-medium text-gray-900 dark:text-gray-100">{invoice.fromName}</p>
 <p className="text-sm text-gray-600 dark:text-gray-300">{invoice.fromAddress}</p>
 <p className="text-sm text-gray-600 dark:text-gray-300">{invoice.fromEmail}</p>
 </div>
 <div>
 <Label className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bill To</Label>
 <p className="mt-1 text-sm font-medium text-gray-900 dark:text-gray-100">{invoice.client}</p>
 <p className="text-sm text-gray-600 dark:text-gray-300">{invoice.clientAddress}</p>
 <p className="text-sm text-gray-600 dark:text-gray-300">{invoice.clientEmail}</p>
 </div>
 </div>
 </CardContent>
 </Card>

 {/* Line Items */}
 <Card>
 <CardContent className="p-6">
 <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">Line Items</h3>
 <div className="overflow-x-auto">
 <table className="w-full">
 <thead>
 <tr className="border-b border-gray-200 dark:border-gray-700">
 <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Description</th>
 <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400">Qty</th>
 <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400">Price</th>
 <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400">Total</th>
 </tr>
 </thead>
 <tbody>
 {invoice.lineItems.map((item) => (
 <tr key={item.id} className="border-b border-gray-100 dark:border-gray-700/50">
 <td className="py-3 text-sm text-gray-900 dark:text-gray-100">{item.description}</td>
 <td className="px-2 py-3 text-right text-sm text-gray-600 dark:text-gray-300">{item.quantity}</td>
 <td className="px-2 py-3 text-right text-sm text-gray-600 dark:text-gray-300">{formatCurrency(item.unitPrice)}</td>
 <td className="px-2 py-3 text-right text-sm font-medium text-gray-900 dark:text-gray-100">{formatCurrency(item.total)}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </CardContent>
 </Card>

 {/* Notes */}
 {invoice.notes && (
 <Card>
 <CardContent className="p-6">
 <h3 className="mb-2 text-sm font-semibold text-gray-900 dark:text-gray-100">Notes</h3>
 <p className="text-sm text-gray-600 dark:text-gray-300">{invoice.notes}</p>
 </CardContent>
 </Card>
 )}
 </div>

 {/* Totals Sidebar */}
 <div className="space-y-6">
 <Card>
 <CardHeader>
 <CardTitle className="text-base">Amount Summary</CardTitle>
 </CardHeader>
 <CardContent className="space-y-3">
 <div className="flex items-center justify-between text-sm">
 <span className="text-gray-500 dark:text-gray-400">Subtotal</span>
 <span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(invoice.subtotal)}</span>
 </div>
 {invoice.taxRate > 0 && (
 <div className="flex items-center justify-between text-sm">
 <span className="text-gray-500 dark:text-gray-400">Tax ({invoice.taxRate}%)</span>
 <span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(invoice.taxAmount)}</span>
 </div>
 )}
 <div className="flex items-center justify-between border-t border-gray-200 pt-3 text-sm font-semibold dark:border-gray-700">
 <span className="text-gray-900 dark:text-gray-100">Total</span>
 <span className="text-gray-900 dark:text-gray-100">{formatCurrency(invoice.total)}</span>
 </div>
 {invoice.amountPaid > 0 && (
 <div className="flex items-center justify-between text-sm text-green-600 dark:text-green-400">
 <span>Amount Paid</span>
 <span className="font-medium">{formatCurrency(invoice.amountPaid)}</span>
 </div>
 )}
 <div className="flex items-center justify-between border-t border-gray-200 pt-3 text-sm dark:border-gray-700">
 <span className="font-semibold text-gray-900 dark:text-gray-100">Amount Due</span>
 <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{formatCurrency(invoice.amountDue)}</span>
 </div>
 <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-xs text-gray-500 dark:bg-gray-700/50 dark:text-gray-400">
 <Clock className="h-4 w-4 shrink-0" />
 Due {formatDate(invoice.dueDate)}
 </div>
 </CardContent>
 </Card>

 <Card>
 <CardHeader>
 <CardTitle className="text-base">Actions</CardTitle>
 </CardHeader>
 <CardContent className="space-y-2">
 <Button variant="outline" className="w-full" onClick={() => setSendDialogOpen(true)}>
 <Mail className="h-4 w-4" />
 Send Invoice
 </Button>
 <Button variant="outline" className="w-full">
 <Printer className="h-4 w-4" />
 Print
 </Button>
 <Button variant="outline" className="w-full">
 <Download className="h-4 w-4" />
 Download PDF
 </Button>
 </CardContent>
 </Card>
 </div>
 </div>

 <SendInvoiceDialog open={sendDialogOpen} onOpenChange={setSendDialogOpen} invoice={invoice} />
 </div>
 );
}
