import OpenAI from "openai";
import { SupabaseClient } from "@supabase/supabase-js";
import { User } from "../../types";
import { Insight } from "../../types";
import { ExpenseService } from "./expense.service";
import { IncomeService } from "./income.service";
import { InvoiceService } from "./invoice.service";
import { TaxService } from "./tax.service";

export class AIInsightsService {
 private openai: OpenAI;

 constructor(
 private supabase: SupabaseClient,
 private expenseService: ExpenseService,
 private incomeService: IncomeService,
 private invoiceService: InvoiceService,
 private taxService: TaxService,
 ) {
 this.openai = new OpenAI({
 apiKey: process.env.OPENAI_API_KEY,
 });
 }

 async generateInsights(userId: string, userCurrency: string): Promise<Insight[]> {
 const insights: Insight[] = [];

 try {
 await Promise.allSettled([
 this.analyzeRevenueTrends(userId, userCurrency).then(i => { if (i) insights.push(i); }),
 this.analyzeExpenses(userId, userCurrency).then(i => { if (i) insights.push(i); }),
 this.analyzeProductivity(userId).then((i) => { if (i) insights.push(i); }),
 this.analyzeCashFlow(userId, userCurrency).then(i => { if (i) insights.push(i); }),
 this.generateTaxSuggestions(userId, userCurrency).then(i => { if (i) insights.push(i); }),
 ]);
 } catch (error) {
 console.error("Error generating insights:", error);
 }

 for (const insight of insights) {
 const { error } = await this.supabase
 .from("insights")
 .upsert(insight, { onConflict: "user_id,type,title" });
 if (error) console.error("Failed to save insight:", error);
 }

 return insights;
 }

 async analyzeRevenueTrends(userId: string, currency: string): Promise<Insight | null> {
 try {
 const summary = await this.incomeService.getSummary(userId, undefined, undefined, currency);

 const monthlyData = Object.entries(summary.by_month || {})
 .sort(([a], [b]) => a.localeCompare(b))
 .slice(-6);

 if (monthlyData.length < 2) return null;

 const values = monthlyData.map(([, v]) => v.total);
 const trend = values[values.length - 1] - values[0];
 const trendPercent = values[0] > 0 ? (trend / values[0]) * 100 : 0;

 let title = "Revenue trend: stable";
 let description = `Revenue has remained stable over the last ${monthlyData.length} months.`;

 if (trendPercent > 10) {
 title = "Revenue is trending upward";
 description = `Revenue has increased by ${trendPercent.toFixed(1)}% over the last ${monthlyData.length} months.`;
 } else if (trendPercent < -10) {
 title = "Revenue is trending downward";
 description = `Revenue has decreased by ${Math.abs(trendPercent).toFixed(1)}% over the last ${monthlyData.length} months.`;
 }

 return {
 id: "",
 user_id: userId,
 type: "revenue_trend",
 title,
 description,
 data: { monthly: monthlyData, trend_percent: trendPercent },
 confidence_score: Math.min(values.length / 6, 1),
 created_at: new Date().toISOString(),
 };
 } catch {
 return null;
 }
 }

 async analyzeExpenses(userId: string, currency: string): Promise<Insight | null> {
 try {
 const summary = await this.expenseService.getSummary(userId, undefined, undefined, currency);

 const categories = Object.entries(summary.by_category || {})
 .sort(([, a], [, b]) => b.total - a.total);

 if (categories.length === 0) return null;

 const [topCategory, topData] = categories[0];
 const totalExpenses = summary.total_amount;
 const topPercent = totalExpenses > 0 ? (topData.total / totalExpenses * 100).toFixed(1) : "0";

 return {
 id: "",
 user_id: userId,
 type: "expense_analysis",
 title: `Top expense category: ${topCategory}`,
 description: `${topCategory} accounts for ${topPercent}% of your total expenses (${this.formatCurrency(topData.total, currency)}). Consider reviewing recurring expenses in this category.`,
 data: { top_category: topCategory, percentage: topPercent, total_expenses: totalExpenses },
 confidence_score: 0.85,
 created_at: new Date().toISOString(),
 };
 } catch {
 return null;
 }
 }

 async analyzeProductivity(userId: string): Promise<Insight | null> {
 try {
 const { data, error } = await this.supabase
 .from("time_entries")
 .select("*")
 .eq("user_id", userId)
 .gte("start_time", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
 .order("start_time", { ascending: false });

 if (error || !data || data.length === 0) return null;

 const entries = data;
 const totalMinutes = entries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0);
 const avgDuration = totalMinutes / entries.length;
 const billableMinutes = entries.filter(e => e.billable).reduce((sum, e) => sum + (e.duration_minutes || 0), 0);
 const billableRate = totalMinutes > 0 ? (billableMinutes / totalMinutes) * 100 : 0;

 return {
 id: "",
 user_id: userId,
 type: "productivity",
 title: "Productivity summary (30 days)",
 description: `You logged ${entries.length} time entries totalling ${this.formatDuration(totalMinutes)}. ${billableRate.toFixed(0)}% was billable time.`,
 data: { entries_count: entries.length, total_minutes: totalMinutes, billable_rate: billableRate },
 confidence_score: 0.9,
 created_at: new Date().toISOString(),
 };
 } catch {
 return null;
 }
 }

 async analyzeCashFlow(userId: string, currency: string): Promise<Insight | null> {
 try {
 const [incomeSummary, expenseSummary] = await Promise.all([
 this.incomeService.getSummary(userId, undefined, undefined, currency),
 this.expenseService.getSummary(userId, undefined, undefined, currency),
 ]);

 const netCashFlow = incomeSummary.total_amount - expenseSummary.total_amount;

 let title = "";
 let description = "";

 if (netCashFlow > 0) {
 title = "Positive cash flow";
 description = `Your net cash flow is ${this.formatCurrency(netCashFlow, currency)}. Keep maintaining this momentum.`;
 } else if (netCashFlow < 0) {
 title = "Negative cash flow warning";
 description = `Your net cash flow is -${this.formatCurrency(Math.abs(netCashFlow), currency)}. Consider reducing expenses or increasing income.`;
 } else {
 title = "Break-even cash flow";
 description = "Your income matches your expenses exactly.";
 }

 return {
 id: "",
 user_id: userId,
 type: "cash_flow",
 title,
 description,
 data: { net_cash_flow: netCashFlow, income: incomeSummary.total_amount, expenses: expenseSummary.total_amount },
 confidence_score: 0.95,
 created_at: new Date().toISOString(),
 };
 } catch {
 return null;
 }
 }

 async generateTaxSuggestions(userId: string, currency: string): Promise<Insight | null> {
 try {
 const currentYear = new Date().getFullYear();
 const estimate = await this.taxService.getEstimate(userId, currentYear);

 if (!estimate) {
 return {
 id: "",
 user_id: userId,
 type: "tax_suggestion",
 title: "Tax estimate not yet calculated",
 description: "Run a tax estimate for the current year to get personalized suggestions.",
 data: {},
 confidence_score: 0.5,
 created_at: new Date().toISOString(),
 };
 }

 const suggestions: string[] = [];
 if (estimate.effective_rate > 30) {
 suggestions.push("Your effective tax rate is above 30%. Consider consulting a tax advisor about deductions.");
 }
 if (estimate.estimated_expenses / estimate.estimated_income < 0.2) {
 suggestions.push("Your expenses are less than 20% of income. Track more business expenses for deductions.");
 }
 if (estimate.taxable_income > 0 && estimate.estimated_tax > 0) {
 suggestions.push(`Set aside ${this.formatCurrency(estimate.estimated_tax / 12, currency)} monthly for tax payments.`);
 }

 return {
 id: "",
 user_id: userId,
 type: "tax_suggestion",
 title: "Tax planning suggestions",
 description: suggestions.join(" ") || "Your tax situation looks reasonable.",
 data: { suggestions },
 confidence_score: 0.8,
 created_at: new Date().toISOString(),
 };
 } catch {
 return null;
 }
 }

 async getInsights(userId: string) {
 const { data, error } = await this.supabase
 .from("insights")
 .select("*")
 .eq("user_id", userId)
 .order("created_at", { ascending: false });

 if (error) throw new Error(error.message);
 return data as Insight[];
 }

 async getByType(userId: string, type: Insight["type"]) {
 const { data, error } = await this.supabase
 .from("insights")
 .select("*")
 .eq("user_id", userId)
 .eq("type", type)
 .order("created_at", { ascending: false });

 if (error) throw new Error(error.message);
 return data as Insight[];
 }

 private formatCurrency(amount: number, currency: string): string {
 return new Intl.NumberFormat("en-US", {
 style: "currency",
 currency,
 minimumFractionDigits: 2,
 maximumFractionDigits: 2,
 }).format(amount);
 }

 private formatDuration(minutes: number): string {
 const hours = Math.floor(minutes / 60);
 const mins = minutes % 60;
 if (hours > 0) return `${hours}h ${mins}m`;
 return `${mins}m`;
 }
}