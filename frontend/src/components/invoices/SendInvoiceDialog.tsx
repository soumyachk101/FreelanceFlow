"use client";

import { useState } from "react";
import { Mail, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
 Dialog,
 DialogContent,
 DialogDescription,
 DialogFooter,
 DialogHeader,
 DialogTitle,
} from "@/components/ui/dialog";

interface Invoice {
 id: string;
 number: string;
 client: string;
 clientEmail: string;
 amount: number;
 dueDate: string;
}

interface SendInvoiceDialogProps {
 open: boolean;
 onOpenChange: (open: boolean) => void;
 invoice: Invoice;
}

export function SendInvoiceDialog({ open, onOpenChange, invoice }: SendInvoiceDialogProps) {
 const [message, setMessage] = useState("");
 const [sending, setSending] = useState(false);

 const handleSend = async () => {
 setSending(true);
 // Simulate send
 await new Promise((r) => setTimeout(r, 1000));
 setSending(false);
 onOpenChange(false);
 setMessage("");
 };

 return (
 <Dialog open={open} onOpenChange={onOpenChange}>
 <DialogContent size="md">
 <DialogHeader>
 <DialogTitle>Send Invoice</DialogTitle>
 <DialogDescription>
 Send invoice {invoice.number} to {invoice.client}
 </DialogDescription>
 </DialogHeader>
 <div className="space-y-4 py-4">
 <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
 <div className="flex items-center justify-between text-sm">
 <span className="text-gray-500 dark:text-gray-400">To:</span>
 <span className="font-medium text-gray-900 dark:text-gray-100">{invoice.clientEmail}</span>
 </div>
 <div className="flex items-center justify-between text-sm mt-2">
 <span className="text-gray-500 dark:text-gray-400">Amount:</span>
 <span className="font-medium text-gray-900 dark:text-gray-100">${invoice.amount.toFixed(2)}</span>
 </div>
 <div className="flex items-center justify-between text-sm mt-2">
 <span className="text-gray-500 dark:text-gray-400">Due Date:</span>
 <span className="font-medium text-gray-900 dark:text-gray-100">{new Date(invoice.dueDate).toLocaleDateString()}</span>
 </div>
 </div>
 <div className="space-y-2">
 <Label htmlFor="message">Message (Optional)</Label>
 <Textarea
 id="message"
 value={message}
 onChange={(e) => setMessage(e.target.value)}
 placeholder="Add a personal message for your client..."
 rows={3}
 />
 </div>
 </div>
 <DialogFooter>
 <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sending}>Cancel</Button>
 <Button onClick={handleSend} loading={sending}>
 <Mail className="h-4 w-4" />
 Send Invoice
 </Button>
 </DialogFooter>
 </DialogContent>
 </Dialog>
 );
}
