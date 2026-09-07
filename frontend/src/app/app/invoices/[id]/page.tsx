"use client";

import { useState } from "react";
import { InvoiceDetail } from "@/components/invoices/InvoiceDetail";

const mockInvoice = {
 id: "1",
 number: "INV-001",
 client: "Acme Corp",
 clientEmail: "billing@acmecorp.com",
 clientAddress: "123 Business St, Suite 100\nSan Francisco, CA 94102",
 fromName: "Soumya Chakraborty",
 fromEmail: "soumya@freelanceflow.com",
 fromAddress: "456 Freelancer Lane\nOakland, CA 94601",
 issueDate: "2024-12-01",
 dueDate: "2024-12-15",
 status: "sent",
 notes: "Payment is due within 14 days. Thank you for your business!",
 lineItems: [
 { id: "1", description: "Website design services - Homepage", quantity: 1, unitPrice: 1500, total: 1500 },
 { id: "2", description: "Website design services - About page", quantity: 1, unitPrice: 1000, total: 1000 },
 { id: "3", description: "Development - Responsive implementation", quantity: 8, unitPrice: 125, total: 1000 },
 ],
 subtotal: 3500,
 taxRate: 0,
 taxAmount: 0,
 total: 3500,
 amountPaid: 0,
 amountDue: 3500,
};

export default function InvoiceDetailPage() {
 return <InvoiceDetail invoice={mockInvoice} />;
}
