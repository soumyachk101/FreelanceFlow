"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { InvoiceFilters } from "@/components/invoices/InvoiceFilters";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";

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

export default function InvoicesPage() {
 const [invoices, setInvoices] = useState<Invoice[]>([]);
 const [loading, setLoading] = useState(true);
 const [filters, setFilters] = useState({
 search: "",
 status: "all",
 clientId: "all",
 dateFrom: "",
 dateTo: "",
 });

 const clients = [
 { id: "1", name: "Acme Corp" },
 { id: "2", name: "Globex Inc" },
 { id: "3", name: "Initech" },
 { id: "4", name: "Umbrella Corp" },
 { id: "5", name: "Stark Industries" },
 ];

 useEffect(() => {
 setLoading(true);
 setTimeout(() => {
 setInvoices([
 { id: "1", number: "INV-001", client: "Acme Corp", project: "Website Redesign", issueDate: "2024-12-01", dueDate: "2024-12-15", amount: 3500, status: "sent" },
 { id: "2", number: "INV-002", client: "Globex Inc", project: "Mobile App", issueDate: "2024-12-05", dueDate: "2024-12-20", amount: 2800, status: "paid" },
 { id: "3", number: "INV-003", client: "Initech", project: "E-commerce", issueDate: "2024-11-28", dueDate: "2024-12-10", amount: 1500, status: "overdue" },
 { id: "4", number: "INV-004", client: "Umbrella Corp", issueDate: "2024-12-10", dueDate: "2024-12-25", amount: 4200, status: "draft" },
 { id: "5", number: "INV-005", client: "Stark Industries", issueDate: "2024-12-08", dueDate: "2024-12-22", amount: 8900, status: "paid" },
 ]);
 setLoading(false);
 }, 500);
 }, []);

 const filtered = invoices.filter((inv) => {
 if (filters.search && !inv.number.toLowerCase().includes(filters.search.toLowerCase()) && !inv.client.toLowerCase().includes(filters.search.toLowerCase())) return false;
 if (filters.status !== "all" && inv.status !== filters.status) return false;
 if (filters.clientId !== "all" && inv.client !== clients.find(c => c.id === filters.clientId)?.name) return false;
 if (filters.dateFrom && new Date(inv.issueDate) < new Date(filters.dateFrom)) return false;
 if (filters.dateTo && new Date(inv.issueDate) > new Date(filters.dateTo)) return false;
 return true;
 });

 return (
 <div>
 <PageHeader
 title="Invoices"
 subtitle="Manage and track your invoices"
 actions={
 <Button asChild>
 <Link href="/app/invoices/new">
 <Plus className="h-4 w-4" />
 New Invoice
 </Link>
 </Button>
 }
 />

 <div className="space-y-6">
 <InvoiceFilters {...filters} clients={clients} onSearchChange={(v) => setFilters({ ...filters, search: v })} onStatusChange={(v) => setFilters({ ...filters, status: v })} onClientChange={(v) => setFilters({ ...filters, clientId: v })} onDateFromChange={(v) => setFilters({ ...filters, dateFrom: v })} onDateToChange={(v) => setFilters({ ...filters, dateTo: v })} onReset={() => setFilters({ search: "", status: "all", clientId: "all", dateFrom: "", dateTo: "" })} />

 <InvoiceTable invoices={filtered} loading={loading} />
 </div>
 </div>
 );
}
