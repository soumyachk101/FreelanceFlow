import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";

export function useRevenueReport(period: "month" | "quarter" | "year", year: number) {
 return useQuery({
 queryKey: ["reports", "revenue", period, year],
 queryFn: async () => {
 const { data } = await apiClient.get(`/reports/revenue?period=${period}&year=${year}`);
 return data;
 },
 });
}

export function useExpenseBreakdown(period: "month" | "quarter" | "year", year: number) {
 return useQuery({
 queryKey: ["reports", "expenses", "breakdown", period, year],
 queryFn: async () => {
 const { data } = await apiClient.get(`/reports/expenses/breakdown?period=${period}&year=${year}`);
 return data;
 },
 });
}

export function useTaxEstimate(year: number) {
 return useQuery({
 queryKey: ["reports", "tax-estimate", year],
 queryFn: async () => {
 const { data } = await apiClient.get(`/reports/tax-estimate?year=${year}`);
 return data;
 },
 });
}

export function useProfitabilityReport(period: "month" | "quarter" | "year", year: number) {
 return useQuery({
 queryKey: ["reports", "profitability", period, year],
 queryFn: async () => {
 const { data } = await apiClient.get(`/reports/profitability?period=${period}&year=${year}`);
 return data;
 },
 });
}
