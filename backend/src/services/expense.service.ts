import { SupabaseClient } from "@supabase/supabase-js";
import { Expense } from "../../types";
import { createError } from "../../middleware/error-handler";
import { uuidSchema, expenseSchema } from "../../utils/validators";
import { CurrencyService } from "../../utils/currency";
import { User } from "../../types";

export class ExpenseService {
 constructor(
 private supabase: SupabaseClient,
 private currencyService: CurrencyService
 ) {}

 async list(userId: string, page: number, pageSize: number, filters?: {
 project_id?: string;
 category?: string;
 start_date?: string;
 end_date?: string;
 }) {
 const from = (page - 1) * pageSize;
 const to = from + pageSize - 1;

 let query = this.supabase
 .from("expenses")
 .select("*", { count: "exact" })
 .eq("user_id", userId)
 .order("expense_date", { ascending: false })
 .range(from, to);

 if (filters?.project_id) {
 query = query.eq("project_id", filters.project_id);
 }
 if (filters?.category) {
 query = query.eq("category", filters.category);
 }
 if (filters?.start_date) {
 query = query.gte("expense_date", filters.start_date);
 }
 if (filters?.end_date) {
 query = query.lte("expense_date", filters.end_date);
 }

 const { data, error, count } = await query;

 if (error) throw createError(error.message, 400);
 return { data: data as Expense[], total: count || 0 };
 }

 async getById(userId: string, expenseId: string) {
 const validatedId = uuidSchema.parse(expenseId);

 const { data, error } = await this.supabase
 .from("expenses")
 .select("*")
 .eq("id", validatedId)
 .eq("user_id", userId)
 .single();

 if (error) throw createError("Expense not found", 404);
 return data as Expense;
 }

 async create(userId: string, input: unknown) {
 const validated = expenseSchema.parse(input);

 const { data, error } = await this.supabase
 .from("expenses")
 .insert({ ...validated, user_id: userId })
 .select()
 .single();

 if (error) throw createError(error.message, 400);
 return data as Expense;
 }

 async update(userId: string, expenseId: string, input: unknown) {
 const validatedId = uuidSchema.parse(expenseId);
 const updates = expenseSchema.partial().parse(input);

 const { data, error } = await this.supabase
 .from("expenses")
 .update({ ...updates, updated_at: new Date().toISOString() })
 .eq("id", validatedId)
 .eq("user_id", userId)
 .select()
 .single();

 if (error) throw createError(error.message, 400);
 return data as Expense;
 }

 async delete(userId: string, expenseId: string) {
 const validatedId = uuidSchema.parse(expenseId);

 const { error } = await this.supabase
 .from("expenses")
 .delete()
 .eq("id", validatedId)
 .eq("user_id", userId);

 if (error) throw createError(error.message, 400);
 }

 async getSummary(userId: string, startDate?: string, endDate?: string, userCurrency?: string) {
 let query = this.supabase
 .from("expenses")
 .select("*")
 .eq("user_id", userId);

 if (startDate) query = query.gte("expense_date", startDate);
 if (endDate) query = query.lte("expense_date", endDate);

 const { data, error } = await query;

 if (error) throw createError(error.message, 400);

 const expenses = data as Expense[];
 const currency = userCurrency || "USD";

 const byCategory: Record<string, { total: number; count: number }> = {};
 const byMonth: Record<string, { total: number; count: number }> = {};

 let totalAmount = 0;
 let totalTaxDeductible = 0;

 for (const expense of expenses) {
 let amount = expense.amount;
 if (expense.currency !== currency) {
 try {
 amount = await this.currencyService.convert(amount, expense.currency, currency);
 } catch {
 console.warn(`Failed to convert ${expense.currency} to ${currency}`);
 }
 }

 totalAmount += amount;
 if (expense.tax_deductible) {
 totalTaxDeductible += amount;
 }

 const cat = expense.category;
 if (!byCategory[cat]) byCategory[cat] = { total: 0, count: 0 };
 byCategory[cat].total += amount;
 byCategory[cat].count += 1;

 const monthKey = expense.expense_date.substring(0, 7);
 if (!byMonth[monthKey]) byMonth[monthKey] = { total: 0, count: 0 };
 byMonth[monthKey].total += amount;
 byMonth[monthKey].count += 1;
 }

 return {
 total_amount: Math.round(totalAmount * 100) / 100,
 total_count: expenses.length,
 tax_deductible_amount: Math.round(totalTaxDeductible * 100) / 100,
 by_category: byCategory,
 by_month: byMonth,
 currency,
 };
 }
}