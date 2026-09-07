import { create } from "zustand";
import { persist } from "zustand/middleware";

export type InvoiceStatus = "draft" | "sent" | "viewed" | "paid" | "overdue" | "cancelled";
export type InvoiceSortBy = "date" | "amount" | "client" | "status";

interface InvoiceFilters {
 search: string;
 status: InvoiceStatus | "all";
 clientId: string | "all";
 dateFrom: string;
 dateTo: string;
 sortBy: InvoiceSortBy;
 sortOrder: "asc" | "desc";
}

interface DraftInvoice {
 clientId: string | null;
 projectId: string | null;
 lineItems: {
 description: string;
 quantity: number;
 unitPrice: number;
 }[];
 taxRate: number;
 notes: string;
}

interface InvoicesState {
 filters: InvoiceFilters;
 draftInvoice: DraftInvoice;
 setFilters: (filters: Partial<InvoiceFilters>) => void;
 resetFilters: () => void;
 setDraftInvoice: (invoice: DraftInvoice) => void;
 resetDraftInvoice: () => void;
}

const defaultFilters: InvoiceFilters = {
 search: "",
 status: "all",
 clientId: "all",
 dateFrom: "",
 dateTo: "",
 sortBy: "date",
 sortOrder: "desc",
};

const defaultDraftInvoice: DraftInvoice = {
 clientId: null,
 projectId: null,
 lineItems: [],
 taxRate: 0,
 notes: "",
};

export const useInvoicesStore = create<InvoicesState>()(
 persist(
 (set) => ({
 filters: defaultFilters,
 draftInvoice: defaultDraftInvoice,

 setFilters: (newFilters) =>
 set((state) => ({
 filters: { ...state.filters, ...newFilters },
 })),

 resetFilters: () =>
 set({ filters: defaultFilters }),

 setDraftInvoice: (invoice) =>
 set({ draftInvoice: invoice }),

 resetDraftInvoice: () =>
 set({ draftInvoice: defaultDraftInvoice }),
 }),
 {
 name: "invoices-storage",
 }
 )
);
