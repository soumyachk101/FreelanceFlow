import { SupabaseClient } from "@supabase/supabase-js";
import { TaxEstimate, TaxBreakdownItem } from "../../types";
import { IncomeService } from "./income.service";
import { ExpenseService } from "./expense.service";
import { createError } from "../../middleware/error-handler";
import { z } from "zod";

export class TaxService {
 constructor(
 private supabase: SupabaseClient,
 private incomeService: IncomeService,
 private expenseService: ExpenseService,
 ) {}

 async calculate(userId: string, taxYear: number, userCurrency: string) {
 const yearStart = `${taxYear}-01-01T00:00:00Z`;
 const yearEnd = `${taxYear}-12-31T23:59:59Z`;

 const incomeData = await this.incomeService.getSummary(userId, yearStart, yearEnd, userCurrency);
 const expenseData = await this.expenseService.getSummary(userId, yearStart, yearEnd, userCurrency);

 const estimatedIncome = incomeData.total_amount;
 const estimatedExpenses = expenseData.tax_deductible_amount;
 const taxableIncome = Math.max(0, estimatedIncome - estimatedExpenses);

 const breakdown = this.calculateBreakdown(taxableIncome, userCurrency);
 const estimatedTax = breakdown.reduce((sum, item) => sum + item.tax_amount, 0);
 const effectiveRate = estimatedIncome > 0 ? (estimatedTax / estimatedIncome) * 100 : 0;

 const taxEstimate = {
 user_id: userId,
 tax_year: taxYear,
 estimated_income: Math.round(estimatedIncome * 100) / 100,
 estimated_expenses: Math.round(estimatedExpenses * 100) / 100,
 taxable_income: Math.round(taxableIncome * 100) / 100,
 estimated_tax: Math.round(estimatedTax * 100) / 100,
 effective_rate: Math.round(effectiveRate * 100) / 100,
 currency: userCurrency,
 breakdown,
 };

 const { data, error } = await this.supabase
 .from("tax_estimates")
 .upsert(taxEstimate, { onConflict: "user_id,tax_year" })
 .select()
 .single();

 if (error) throw createError(error.message, 400);
 return data as TaxEstimate;
 }

 private calculateBreakdown(taxableIncome: number, currency: string): TaxBreakdownItem[] {
 const brackets = [
 { min: 0, max: 10000, rate: 0.10 },
 { min: 10000, max: 40000, rate: 0.12 },
 { min: 40000, max: 80000, rate: 0.22 },
 { min: 80000, max: 165000, rate: 0.24 },
 { min: 165000, max: 215000, rate: 0.32 },
 { min: 215000, max: Infinity, rate: 0.35 },
 ];

 const breakdown: TaxBreakdownItem[] = [];
 let remainingIncome = taxableIncome;

 for (const bracket of brackets) {
 if (remainingIncome <= 0) break;

 const taxableInBracket = Math.min(remainingIncome, bracket.max - bracket.min);
 const taxAmount = taxableInBracket * bracket.rate;

 if (taxAmount > 0.01) {
 breakdown.push({
 category: `Income $${bracket.min.toLocaleString()} - ${bracket.max === Infinity ? '+' : `$${bracket.max.toLocaleString()}`}`,
 amount: Math.round(taxableInBracket * 100) / 100,
 rate: bracket.rate * 100,
 tax_amount: Math.round(taxAmount * 100) / 100,
 });
 }

 remainingIncome -= taxableInBracket;
 }

 return breakdown;
 }

 async getEstimate(userId: string, taxYear: number) {
 const { data, error } = await this.supabase
 .from("tax_estimates")
 .select("*")
 .eq("user_id", userId)
 .eq("tax_year", taxYear)
 .single();

 if (error && error.code !== "PGRST116") {
 throw createError(error.message, 400);
 }

 return data as TaxEstimate | null;
 }

 async listEstimates(userId: string) {
 const { data, error } = await this.supabase
 .from("tax_estimates")
 .select("*")
 .eq("user_id", userId)
 .order("tax_year", { ascending: false });

 if (error) throw createError(error.message, 400);
 return data as TaxEstimate[];
 }
}