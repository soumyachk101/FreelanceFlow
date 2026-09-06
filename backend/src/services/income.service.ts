import { SupabaseClient } from "@supabase/supabase-js";
import { Income } from "../../types";
import { createError } from "../../middleware/error-handler";
import { uuidSchema, incomeSchema } from "../../utils/validators";
import { CurrencyService } from "../../utils/currency";

export class IncomeService {
 constructor(
 private supabase: SupabaseClient,
 private currencyService: CurrencyService
 ) {}

 async list(userId: string, page: number, pageSize: number, filters?: {
 project_id?: string;
 start_date?: string;
 end_date?: string;
 }) {
 const from = (page - 1) * pageSize;
 const to = from + pageSize - 1;

 let query = this.supabase
 .from("income")
 .select("*", { count: "exact" })
 .eq("user_id", userId)
 .order("income_date", { ascending: false })
 .range(from, to);

 if (filters?.project_id) {
 query = query.eq("project_id", filters.project_id);
 }
 if (filters?.start_date) {
 query = query.gte("income_date", filters.start_date);
 }
 if (filters?.end_date) {
 query = query.lte("income_date", filters.end_date);
 }

 const { data, error, count } = await query;

 if (error) throw createError(error.message, 400);
 return { data: data as Income[], total: count || 0 };
 }

 async getById(userId: string, incomeId: string) {
 const validatedId = uuidSchema.parse(incomeId);

 const { data, error } = await this.supabase
 .from("income")
 .select("*")
 .eq("id", validatedId)
 .eq("user_id", userId)
 .single();

 if (error) throw createError("Income record not found", 404);
 return data as Income;
 }

 async create(userId: string, input: unknown) {
 const validated = incomeSchema.parse(input);

 const { data, error } = await this.supabase
 .from("income")
 .insert({ ...validated, user_id: userId })
 .select()
 .single();

 if (error) throw createError(error.message, 400);
 return data as Income;
 }

 async update(userId: string, incomeId: string, input: unknown) {
 const validatedId = uuidSchema.parse(incomeId);
 const updates = incomeSchema.partial().parse(input);

 const { data, error } = await this.supabase
 .from("income")
 .update({ ...updates, updated_at: new Date().toISOString() })
 .eq("id", validatedId)
 .eq("user_id", userId)
 .select()
 .single();

 if (error) throw createError(error.message, 400);
 return data as Income;
 }

 async delete(userId: string, incomeId: string) {
 const validatedId = uuidSchema.parse(incomeId);

 const { error } = await this.supabase
 .from("income")
 .delete()
 .eq("id", validatedId)
 .eq("user_id", userId);

 if (error) throw createError(error.message, 400);
 }

 async getSummary(userId: string, startDate?: string, endDate?: string, userCurrency?: string) {
 let query = this.supabase
 .from("income")
 .select("*")
 .eq("user_id", userId);

 if (startDate) query = query.gte("income_date", startDate);
 if (endDate) query = query.lte("income_date", endDate);

 const { data, error } = await query;

 if (error) throw createError(error.message, 400);

 const incomes = data as Income[];
 const currency = userCurrency || "USD";

 const byMonth: Record<string, { total: number; count: number }> = {};
 const bySource: Record<string, { total: number; count: number }> = {};

 let totalAmount = 0;
 let totalTaxWithheld = 0;

 for (const income of incomes) {
 let amount = income.amount;
 if (income.currency !== currency) {
 try {
 amount = await this.currencyService.convert(amount, income.currency, currency);
 } catch {
 console.warn(`Failed to convert ${income.currency} to ${currency}`);
 }
 }

 totalAmount += amount;
 if (income.tax_withheld) {
 totalTaxWithheld += income.tax_withheld;
 }

 const monthKey = income.income_date.substring(0, 7);
 if (!byMonth[monthKey]) byMonth[monthKey] = { total: 0, count: 0 };
 byMonth[monthKey].total += amount;
 byMonth[monthKey].count += 1;

 const source = income.source;
 if (!bySource[source]) bySource[source] = { total: 0, count: 0 };
 bySource[source].total += amount;
 bySource[source].count += 1;
 }

 return {
 total_amount: Math.round(totalAmount * 100) / 100,
 total_count: incomes.length,
 total_tax_withheld: Math.round(totalTaxWithheld * 100) / 100,
 by_month: byMonth,
 by_source: bySource,
 currency,
 };
 }
}