import { SupabaseClient } from "@supabase/supabase-js";
import { CreateIncomeInput, UpdateIncomeInput, Income, IncomeFilter } from "../../types";
import { calculatePagination, paginatedResponse } from "../../utils/response";

export class IncomeService {
 constructor(private supabase: SupabaseClient) {}

 async create(userId: string, input: CreateIncomeInput): Promise<Income> {
 const { data, error } = await this.supabase
 .from("income")
 .insert({
 ...input,
 user_id: userId,
 project_id: input.project_id || null,
 })
 .select("*")
 .single();

 if (error) throw new Error(error.message);
 return data as Income;
 }

 async findAll(userId: string, filter: IncomeFilter): Promise<PaginatedResponse<Income>> {
 let query = this.supabase.from("income").select("*", { count: "exact" }).eq("user_id", userId);

 if (filter.source) {
 query = query.ilike("source", `%${filter.source}%`);
 }

 if (filter.payment_method) {
 query = query.eq("payment_method", filter.payment_method);
 }

 if (filter.project_id) {
 query = query.eq("project_id", filter.project_id);
 }

 if (filter.start_date) {
 query = query.gte("income_date", filter.start_date);
 }

 if (filter.end_date) {
 query = query.lte("income_date", filter.end_date);
 }

 const { page, limit, offset, sort_by, sort_order } = calculatePagination(filter as Record<string, unknown>);
 query = query.order(sort_by, { ascending: sort_order === "asc" }).range(offset, offset + limit - 1);

 const { data, error, count } = await query;

 if (error) throw new Error(error.message);

 return {
 data: (data as Income[]) || [],
 total: count || 0,
 page,
 limit,
 total_pages: Math.ceil((count || 0) / limit),
 };
 }

 async findById(userId: string, incomeId: string): Promise<Income> {
 const { data, error } = await this.supabase
 .from("income")
 .select("*")
 .eq("user_id", userId)
 .eq("id", incomeId)
 .single();

 if (error) throw new Error(error.message || "Income record not found");
 return data as Income;
 }

 async update(userId: string, incomeId: string, input: UpdateIncomeInput): Promise<Income> {
 const updates: Record<string, unknown> = { ...input };
 if (updates.project_id === "") updates.project_id = null;

 const { data, error } = await this.supabase
 .from("income")
 .update(updates)
 .eq("user_id", userId)
 .eq("id", incomeId)
 .select("*")
 .single();

 if (error) throw new Error(error.message || "Income record not found");
 return data as Income;
 }

 async delete(userId: string, incomeId: string): Promise<void> {
 const { error } = await this.supabase
 .from("income")
 .delete()
 .eq("user_id", userId)
 .eq("id", incomeId);

 if (error) throw new Error(error.message || "Income record not found");
 }

 async getTotal(userId: string, startDate?: string, endDate?: string): Promise<{ total: number; count: number }> {
 let query = this.supabase
 .from("income")
 .select("amount", { count: "exact" })
 .eq("user_id", userId);

 if (startDate) {
 query = query.gte("income_date", startDate);
 }

 if (endDate) {
 query = query.lte("income_date", endDate);
 }

 const { data, error, count } = await query;

 if (error) throw new Error(error.message);

 const total = (data as { amount: number }[])?.reduce((sum, income) => sum + income.amount, 0) || 0;

 return {
 total: Math.round(total * 100) / 100,
 count: count || 0,
 };
 }

 async getMonthlyBreakdown(userId: string, year: number): Promise<Record<string, number>> {
 const yearStart = `${year}-01-01`;
 const yearEnd = `${year}-12-31`;

 const { data, error } = await this.supabase
 .from("income")
 .select("amount, income_date")
 .eq("user_id", userId)
 .gte("income_date", yearStart)
 .lte("income_date", yearEnd);

 if (error) throw new Error(error.message);

 const monthlyTotals: Record<string, number> = {};
 for (const income of data as { amount: number; income_date: string }[]) {
 const month = income.income_date.substring(0, 7);
 monthlyTotals[month] = (monthlyTotals[month] || 0) + income.amount;
 }

 return monthlyTotals;
 }
}
