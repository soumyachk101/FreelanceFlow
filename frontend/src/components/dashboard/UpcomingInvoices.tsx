"use client";

import { useState } from "react";
import { Clock, DollarSign, FileText, MoreHorizontal, Send } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
 Dialog,
 DialogContent,
 DialogDescription,
 DialogFooter,
 DialogHeader,
 DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface UpcomingInvoicesProps {
 invoices: {
 id: string;
 client: string;
 amount: number;
 dueDate: string;
 status: string;
 }[];
 loading?: boolean;
}

export function UpcomingInvoices({ invoices, loading }: UpcomingInvoicesProps) {
 const [sendDialogOpen, setSendDialogOpen] = useState(false);
 const [selectedInvoice, setSelectedInvoice] = useState<{ id: string; client: string } | null>(null);

 const getStatusVariant = (status: string) => {
 switch (status) {
 case "paid": return "success";
 case "overdue": return "danger";
 case "sent": return "info";
 case "draft": return "secondary";
 default: return "secondary";
 }
 };

 const getStatusLabel = (status: string) => {
 return status.charAt(0).toUpperCase() + status.slice(1);
 };

 if (loading) {
 return (
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4 flex items-center justify-between">
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Upcoming Invoices</h3>
 </div>
 <div className="space-y-4">
 {[1, 2, 3].map((i) => (
 <div key={i} className="flex items-center justify-between animate-pulse">
 <div className="flex items-center gap-3">
 <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
 <div>
 <div className="h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
 <div className="mt-1 h-3 w-20 rounded bg-gray-200 dark:bg-gray-700" />
 </div>
 </div>
 <div className="h-4 w-16 rounded bg-gray-200 dark:bg-gray-700" />
 </div>
 ))}
 </div>
 </div>
 );
 }

 return (
 <>
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <div className="mb-4 flex items-center justify-between">
 <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Upcoming Invoices</h3>
 <Button variant="ghost" size="sm">
 View All
 </Button>
 </div>
 <div className="space-y-3">
 {invoices.length === 0 ? (
 <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">No upcoming invoices</p>
 ) : (
 invoices.slice(0, 5).map((invoice) => (
 <div key={invoice.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50">
 <div className="flex items-center gap-3">
 <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
 <FileText className="h-5 w-5" />
 </div>
 <div>
 <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{invoice.client}</p>
 <p className="text-xs text-gray-500 dark:text-gray-400">Due {formatDate(invoice.dueDate)}</p>
 </div>
 </div>
 <div className="flex items-center gap-2">
 <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(invoice.amount)}</span>
 <Badge variant={getStatusVariant(invoice.status)}>{getStatusLabel(invoice.status)}</Badge>
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button variant="ghost" size="icon-sm" className="h-8 w-8">
 <MoreHorizontal className="h-4 w-4" />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end">
 <DropdownMenuItem onClick={() => { setSelectedInvoice(invoice); setSendDialogOpen(true); }}>
 <Send className="h-4 w-4" />
 Send Invoice
 </DropdownMenuItem>
 <DropdownMenuItem>
 <DollarSign className="h-4 w-4" />
 Mark as Paid
 </DropdownMenuItem>
 <DropdownMenuItem>
 <Clock className="h-4 w-4" />
 Add Reminder
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 </div>
 </div>
 ))
 )}
 </div>
 </div>

 <Dialog open={sendDialogOpen} onOpenChange={setSendDialogOpen}>
 <DialogContent size="md">
 <DialogHeader>
 <DialogTitle>Send Invoice</DialogTitle>
 <DialogDescription>
 Send invoice to {selectedInvoice?.client}
 </DialogDescription>
 </DialogHeader>
 <div className="space-y-4 py-4">
 <div className="space-y-2">
 <Label>To</Label>
 <input type="text" value={selectedInvoice?.client || ""} readOnly className="h-10 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm dark:border-gray-600 dark:bg-gray-700" />
 </div>
 <div className="space-y-2">
 <Label>Message (Optional)</Label>
 <Textarea placeholder="Add a message for your client..." />
 </div>
 </div>
 <DialogFooter>
 <Button variant="outline" onClick={() => setSendDialogOpen(false)}>Cancel</Button>
 <Button onClick={() => setSendDialogOpen(false)}>Send Invoice</Button>
 </DialogFooter>
 </DialogContent>
 </Dialog>
 </>
 );
}
