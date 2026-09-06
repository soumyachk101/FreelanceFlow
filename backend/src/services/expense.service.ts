import { SupabaseClient } from "@supabase/supabase-js";
import { CreateExpenseInput, UpdateExpenseInput, Expense, ExpenseSummary, ExpenseFilter } from "../../types";
import { calculatePagination, paginatedResponse } from "../../utils/response";

export class ExpenseService {
 constructor(private supabase: SupabaseClient) {}

 async create(userId: string, input: CreateExpenseInput): Promise<Expense> {
 const { data, error } = await this.supabase
 .from("expenses")
 .insert({
 ...input,
 user_id: userId,
 project_id: input.project_id || null,
 receipt_url: input.receipt_url || null,
 })
 .select("*")
 .single();

 if (error) throw new Error(error.message);
 return data as Expense;
 }

 async findAll(userId: string, filter: ExpenseFilter): Promise<PaginatedResponse<Expense>> {
 let query = this.supabase.from("expenses").select("*", { count: "exact" }).eq("user_id", userId);

 if (filter.category) {
 query = query.eq("category", filter.category);
 }

 if (filter.project_id) {
 query = query.eq("project_id", filter.project_id);
 }

 if (filter.is_billable !== undefined) {
 query = query.eq("is_billable", filter.is_billable);
 }

 if (filter.min_amount !== undefined) {
 query = query.gte("amount", filter.min_amount);
 }

 if (filter.max_amount !== undefined) {
 query = query.lte("amount", filter.max_amount);
 }

 if (filter.start_date) {
 query = query.gte("expense_date", filter.start_date);
 }

 if (filter.end_date) {
 query = query.lte("expense_date", filter.end_date);
 }

 const { page, limit, offset, sort_by, sort_order } = calculatePagination(filter as Record<string, unknown>);
 query = query.order(sort_by, { ascending: sort_order === "asc" }).range(offset, offset + limit - 1);

 const { data, error, count } = await query;

 if (error) throw new Error(error.message);

 return {
 data: (data as Expense[]) || [],
 total: count || 0,
 page,
 limit,
 total_pages: Math.ceil((count || 0) / limit),
 };
 }

 async findById(userId: string, expenseId: string): Promise<Expense> {
 const { data, error } = await this.supabase
 .from("expenses")
 .select("*")
 .eq("user_id", userId)
 .eq("id", expenseId)
 .single();

 if (error) throw new Error(error.message || "Expense not found");
 return data as Expense;
 }

 async update(userId: string, expenseId: string, input: UpdateExpenseInput): Promise<Expense> {
 const updates: Record<string, unknown> = { ...input };
 if (updates.project_id === "") updates.project_id = null;
 if (updates.receipt_url === "") updates.receipt_url = null;

 const { data, error } = await this.supabase
 .from("expenses")
 .update(updates)
 .eq("user_id", userId)
 .eq("id", expenseId)
 .select("*")
 .single();

 if (error) throw new Error(error.message || "Expense not found");
 return data as Expense;
 }

 async delete(userId: string, expenseId: string): Promise<void> {
 const { error } = await this.supabase
 .from("expenses")
 .delete()
 .eq("user_id", userId)
 .eq("id", expenseId);

 if (error) throw new Error(error.message || "Expense not found");
 }

 async getSummary(userId: string, startDate?: string, endDate?: string): Promise<ExpenseSummary> {
 let query = this.supabase.from("expenses").select("*").eq("user_id", userId);

 if (startDate) {
 query = query.gte("expense_date", startDate);
 }

 if (endDate) {
 query = query.lte("expense_date", endDate);
 }

 const { data, error } = await query;

 if (error) throw new Error(error.message);

 const expenses = (data as Expense[]) || [];
 const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

 const byCategory: Record<string, number> = {};
 for (const expense of expenses) {
 byCategory[expense.category] = (by_category[expense.category] || 0) + expense.amount;
 }

 const billableTotal = expenses.filter((e) => e.is_billable).reduce((sum, e) => sum + e.amount, 0);
 const nonBillableTotal = total - billableTotal;

 const thirtyDaysAgo = new Date();
 thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
 const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0];

 const sixtyDaysAgo = new Date();
 sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
 const sixtyDaysAgoStr = sixtyDaysAgo.toISOString().split("T")[0];

 const { data: olderExpenses } = await this.supabase
 .from("expenses")
 .select("amount")
 .eq("user_id", userId)
 .gte("expense_date", sixtyDaysAgoStr)
 .lt("expense_date", thirtyDaysAgoStr);

 const olderTotal = olderExpenses?.reduce((sum, e) => sum + e.amount, 0) || 0;
 const monthOverMonthChange = olderTotal === 0 ? 0 : ((total - olderTotal) / olderTotal) * 100;

 return {
 total,
 by_category: byCategory,
 billable_total: billableTotal,
 non_billable_total: nonBillableTotal,
 month_over_month_change: Math.round(monthOverMonthChange * 100) / 100,
 };
 }
}
