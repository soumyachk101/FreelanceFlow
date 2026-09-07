import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, setAccessToken } from "@/lib/api";
import type { InvoiceInput, InvoiceFilters } from "@/lib/validators";
import type { InvoiceStatus } from "@/store/invoices-store";

export interface Invoice {
 id: string;
 number: string;
 clientId: string;
 client: string;
 projectId?: string;
 project?: string;
 issueDate: string;
 dueDate: string;
 status: InvoiceStatus;
 subtotal: number;
 taxRate: number;
 taxAmount: number;
 total: number;
 amountPaid: number;
 amountDue: number;
 notes?: string;
 lineItems: {
 id: string;
 description: string;
 quantity: number;
 unitPrice: number;
 total: number;
 }[];
 clientEmail: string;
 fromName: string;
 fromEmail: string;
 fromAddress: string;
 clientAddress: string;
 createdAt: string;
}

export function useInvoices(filters?: Partial<InvoiceFilters>) {
 return useQuery({
 queryKey: ["invoices", filters],
 queryFn: async (): Promise<Invoice[]> => {
 const params = new URLSearchParams();
 if (filters?.status && filters.status !== "all") params.set("status", filters.status);
 if (filters?.clientId && filters.clientId !== "all") params.set("clientId", filters.clientId);
 if (filters?.dateFrom) params.set("dateFrom", filters.dateFrom);
 if (filters?.dateTo) params.set("dateTo", filters.dateTo);
 if (filters?.search) params.set("search", filters.search);
 if (filters?.sortBy) params.set("sortBy", filters.sortBy);
 if (filters?.sortOrder) params.set("sortOrder", filters.sortOrder);

 const { data } = await apiClient.get(`/invoices?${params}`);
 return data;
 },
 });
}

export function useInvoice(id: string) {
 return useQuery({
 queryKey: ["invoices", id],
 queryFn: async (): Promise<Invoice> => {
 const { data } = await apiClient.get(`/invoices/${id}`);
 return data;
 },
 enabled: !!id,
 });
}

export function useCreateInvoice() {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (input: InvoiceInput): Promise<Invoice> => {
 const { data } = await apiClient.post("/invoices", input);
 return data;
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["invoices"] });
 },
 });
}

export function useUpdateInvoice(id: string) {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (input: Partial<InvoiceInput>): Promise<Invoice> => {
 const { data } = await apiClient.put(`/invoices/${id}`, input);
 return data;
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["invoices"] });
 queryClient.invalidateQueries({ queryKey: ["invoices", id] });
 },
 });
}

export function useDeleteInvoice(id: string) {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (): Promise<void> => {
 await apiClient.delete(`/invoices/${id}`);
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["invoices"] });
 },
 });
}

export function useSendInvoice() {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async ({ id, message }: { id: string; message?: string }): Promise<void> => {
 await apiClient.post(`/invoices/${id}/send`, { message });
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["invoices"] });
 },
 });
}

export function useMarkPaid() {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (id: string): Promise<Invoice> => {
 const { data } = await apiClient.post(`/invoices/${id}/mark-paid`);
 return data;
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["invoices"] });
 },
 });
}

export function useInvoiceStats() {
 return useQuery({
 queryKey: ["invoices", "stats"],
 queryFn: async () => {
 const { data } = await apiClient.get("/invoices/stats");
 return data;
 },
 });
}
