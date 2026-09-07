"use client";

import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchInput } from "@/components/shared/SearchInput";

interface InvoiceFiltersProps {
 search: string;
 status: string;
 clientId: string;
 dateFrom: string;
 dateTo: string;
 onSearchChange: (value: string) => void;
 onStatusChange: (value: string) => void;
 onClientChange: (value: string) => void;
 onDateFromChange: (value: string) => void;
 onDateToChange: (value: string) => void;
 onReset: () => void;
 clients: { id: string; name: string }[];
}

export function InvoiceFilters({
 search,
 status,
 clientId,
 dateFrom,
 dateTo,
 onSearchChange,
 onStatusChange,
 onClientChange,
 onDateFromChange,
 onDateToChange,
 onReset,
 clients,
}: InvoiceFiltersProps) {
 return (
 <div className="space-y-4">
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
 <div className="sm:col-span-2">
 <SearchInput value={search} onChange={onSearchChange} placeholder="Search invoices..." />
 </div>
 <div>
 <select
 value={status}
 onChange={(e) => onStatusChange(e.target.value)}
 className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
 >
 <option value="all">All Status</option>
 <option value="draft">Draft</option>
 <option value="sent">Sent</option>
 <option value="paid">Paid</option>
 <option value="overdue">Overdue</option>
 <option value="cancelled">Cancelled</option>
 </select>
 </div>
 <div>
 <select
 value={clientId}
 onChange={(e) => onClientChange(e.target.value)}
 className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
 >
 <option value="all">All Clients</option>
 {clients.map((client) => (
 <option key={client.id} value={client.id}>{client.name}</option>
 ))}
 </select>
 </div>
 <div>
 <div className="relative">
 <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
 <Input type="date" value={dateFrom} onChange={(e) => onDateFromChange(e.target.value)} className="pl-10" />
 </div>
 </div>
 <div>
 <Input type="date" value={dateTo} onChange={(e) => onDateToChange(e.target.value)} />
 </div>
 </div>
 <div className="flex items-center justify-between">
 <p className="text-sm text-gray-500 dark:text-gray-400">
 Filter invoices by date, status, or client
 </p>
 <Button variant="ghost" size="sm" onClick={onReset}>
 Clear Filters
 </Button>
 </div>
 </div>
 );
}
