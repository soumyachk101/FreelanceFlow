import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import type { ExpenseInput } from "@/lib/validators";

export interface Expense {
 id: string;
 category: string;
 amount: number;
 currency: string;
 date: string;
 description: string;
 projectId?: string | null;
 project?: string;
 receiptUrl?: string | null;
 createdAt: string;
}

export function useExpenses(filters?: { category?: string; dateFrom?: string; dateTo?: string; projectId?: string }) {
 return useQuery({
 queryKey: ["expenses", filters],
 queryFn: async (): Promise<Expense[]> => {
 const params = new URLSearchParams();
 if (filters?.category) params.set("category", filters.category);
 if (filters?.dateFrom) params.set("dateFrom", filters.dateFrom);
 if (filters?.dateTo) params.set("dateTo", filters.dateTo);
 if (filters?.projectId) params.set("projectId", filters.projectId);

 const { data } = await apiClient.get(`/expenses?${params}`);
 return data;
 },
 });
}

export function useCreateExpense() {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (input: ExpenseInput): Promise<Expense> => {
 const { data } = await apiClient.post("/expenses", input);
 return data;
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["expenses"] });
 },
 });
}

export function useUpdateExpense(id: string) {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (input: Partial<ExpenseInput>): Promise<Expense> => {
 const { data } = await apiClient.put(`/expenses/${id}`, input);
 return data;
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["expenses"] });
 },
 });
}

export function useDeleteExpense(id: string) {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (): Promise<void> => {
 await apiClient.delete(`/expenses/${id}`);
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["expenses"] });
 },
 });
}

export function useExpenseSummary(filters?: { dateFrom?: string; dateTo?: string }) {
 return useQuery({
 queryKey: ["expenses", "summary", filters],
 queryFn: async () => {
 const params = new URLSearchParams();
 if (filters?.dateFrom) params.set("dateFrom", filters.dateFrom);
 if (filters?.dateTo) params.set("dateTo", filters.dateTo);

 const { data } = await apiClient.get(`/expenses/summary?${params}`);
 return data;
 },
 });
}
