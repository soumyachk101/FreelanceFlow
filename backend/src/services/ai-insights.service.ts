import { SupabaseClient } from "@supabase/supabase-js";
import OpenAI from "openai";
import {
 Project,
 TimeEntry,
 TimeEntryFilter,
 TimeEntrySummary,
 BurnRateAnalysis,
 CashFlowAnalysis,
 ProjectHealthReport,
 RateSuggestion,
 Expense,
 Invoice,
} from "../../types";

export class AIInsightsService {
 private openai: OpenAI;

 constructor(private supabase: SupabaseClient, openaiApiKey: string) {
 this.openai = new OpenAI({ apiKey: openaiApiKey });
 }

 async getRateSuggestion(userId: string, projectId: string): Promise<RateSuggestion> {
 const { data: project } = await this.supabase
 .from("projects")
 .select("*")
 .eq("id", projectId)
 .eq("user_id", userId)
 .single();

 if (!project) throw new Error("Project not found");

 const { data: marketData } = await this.supabase
 .from("projects")
 .select("hourly_rate")
 .eq("user_id", userId)
 .not("hourly_rate", "is", null);

 const rates = (marketData as { hourly_rate: number }[])?.map((p) => p.hourly_rate) || [];
 rates.sort((a, b) => a - b);
 const median = rates.length > 0 ? rates[Math.floor(rates.length / 2)] : 0;

 const prompt = `
 You are a freelance rate consultant. Based on this project data:
 - Current hourly rate: ${project.hourly_rate || "not set"}
 - Project name: ${project.name}
 - Client: ${project.client_name || "unknown"}
 - Total hours logged: ${project.total_hours}
 - Total billed: $${project.total_billed}

 Market median rate for similar projects: $${median}/hour

 Analyze the current rate against the market median and project performance.
 Provide:
 1. A suggested hourly rate
 2. Reasoning for the suggestion
 3. Comparison to market median
 Keep the response concise and structured.
 `;

 const completion = await this.openai.chat.completions.create({
 model: "gpt-4o-mini",
 messages: [{ role: "user", content: prompt }],
 max_tokens: 500,
 temperature: 0.7,
 });

 const reasoning = completion.choices[0]?.message?.content || "Unable to generate suggestion at this time.";
 const suggestedRate = median > 0 ? Math.round(median * 1.1) : project.hourly_rate || 75;

 return {
 suggested_rate: suggestedRate,
 current_rate: project.hourly_rate || null,
 reasoning,
 market_median: median,
 };
 }

 async analyzeBurnRate(userId: string, months: number = 6): Promise<BurnRateAnalysis> {
 const monthsAgo = new Date();
 monthsAgo.setMonth(monthsAgo.getMonth() - months);
 const monthsAgoStr = monthsAgo.toISOString().split("T")[0];

 const { data: expenses } = await this.supabase
 .from("expenses")
 .select("amount, expense_date, category")
 .eq("user_id", userId)
 .gte("expense_date", monthsAgoStr);

 const expenseData = expenses as { amount: number; expense_date: string; category: string }[] || [];
 const totalExpenses = expenseData.reduce((sum, e) => sum + e.amount, 0);
 const monthlyBurn = totalExpenses / months;

 const { data: incomeData } = await this.supabase
 .from("income")
 .select("amount")
 .eq("user_id", userId)
 .gte("income_date", monthsAgoStr);

 const monthlyIncome = (incomeData as { amount: number }[])?.reduce((sum, i) => sum + i.amount, 0) || 0;
 const avgMonthlyIncome = monthlyIncome / months;
 const netMonthlyBurn = monthlyBurn - avgMonthlyIncome;

 const { data: savingsData } = await this.supabase
 .from("income")
 .select("amount")
 .eq("user_id", userId)
 .lt("income_date", monthsAgoStr);

 const totalSavings = (savingsData as { amount: number }[])?.reduce((sum, i) => sum + i.amount, 0) || 0;
 const totalSpent = expenseData.reduce((sum, e) => sum + e.amount, 0);
 const remaining = totalSavings - totalSpent;
 const runwayMonths = netMonthlyBurn > 0 ? remaining / netMonthlyBurn : Infinity;

 const recommendations = [];
 if (netMonthlyBurn > 0 && runwayMonths < 3) {
 recommendations.push("Urgent: Your burn rate exceeds income. Consider reducing expenses or increasing rates.");
 }
 if (runwayMonths < 6) {
 recommendations.push("Warning: Your financial runway is less than 6 months. Review spending.");
 }
 if (runwayMonths > 12) {
 recommendations.push("Good: You have over 12 months of runway. Consider investing in growth.");
 }
 if (recommendations.length === 0) {
 recommendations.push("Your burn rate is sustainable. Keep monitoring monthly.");
 }

 return {
 monthly_burn: Math.round(monthlyBurn * 100) / 100,
 runway_months: runwayMonths === Infinity ? 999 : Math.round(runwayMonths * 10) / 10,
 savings: Math.round(remaining * 100) / 100,
 recommendations,
 };
 }

 async analyzeCashFlow(userId: string): Promise<CashFlowAnalysis> {
 const now = new Date();
 const currentMonthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
 const currentMonthEnd = now.toISOString().split("T")[0];

 const { data: income } = await this.supabase
 .from("income")
 .select("amount")
 .eq("user_id", userId)
 .gte("income_date", currentMonthStart)
 .lte("income_date", currentMonthEnd);

 const { data: expenses } = await this.supabase
 .from("expenses")
 .select("amount")
 .eq("user_id", userId)
 .gte("expense_date", currentMonthStart)
 .lte("expense_date", currentMonthEnd);

 const monthlyIncome = (income as { amount: number }[])?.reduce((sum, i) => sum + i.amount, 0) || 0;
 const monthlyExpenses = (expenses as { amount: number }[])?.reduce((sum, e) => sum + e.amount, 0) || 0;
 const netCashFlow = monthlyIncome - monthlyExpenses;

 const { data: pendingInvoices } = await this.supabase
 .from("invoices")
 .select("total")
 .eq("user_id", userId)
 .in("status", ["sent", "overdue"]);

 const pendingAmount = (pendingInvoices as { total: number }[])?.reduce((sum, i) => sum + i.total, 0) || 0;

 return {
 current_month_income: monthlyIncome,
 current_month_expenses: monthlyExpenses,
 net_cash_flow: netCashFlow,
 pending_invoices: pendingAmount,
 projected_next_month: netCashFlow,
 status: netCashFlow >= 0 ? "positive" : "negative",
 };
 }

 async analyzeProjectHealth(userId: string, projectId: string): Promise<ProjectHealthReport> {
 const { data: project } = await this.supabase
 .from("projects")
 .select("*")
 .eq("id", projectId)
 .eq("user_id", userId)
 .single();

 if (!project) throw new Error("Project not found");

 const { data: timeEntries } = await this.supabase
 .from("time_entries")
 .select("*")
 .eq("project_id", projectId)
 .eq("user_id", userId);

 const { data: invoices } = await this.supabase
 .from("invoices")
 .select("*")
 .eq("project_id", projectId)
 .eq("user_id", userId);

 const { data: expenses } = await this.supabase
 .from("expenses")
 .select("*")
 .eq("project_id", projectId)
 .eq("user_id", userId);

 const totalHours = (timeEntries as TimeEntry[])?.reduce((sum, t) => sum + t.duration_minutes, 0) || 0;
 const billableHours = (timeEntries as TimeEntry[])?.filter((t) => t.is_billable).reduce((sum, t) => sum + t.duration_minutes, 0) || 0;
 const billablePercentage = totalHours > 0 ? (billableHours / totalHours) * 100 : 0;

 const totalInvoiced = (invoices as Invoice[])?.reduce((sum, i) => sum + i.total, 0) || 0;
 const paidInvoices = (invoices as Invoice[])?.filter((i) => i.status === "paid").reduce((sum, i) => sum + i.total, 0) || 0;
 const collectionRate = totalInvoiced > 0 ? (paidInvoices / totalInvoiced) * 100 : 0;

 const totalExpenses = (expenses as Expense[])?.reduce((sum, e) => sum + e.amount, 0) || 0;
 const profit = totalInvoiced - totalExpenses;
 const margin = totalInvoiced > 0 ? (profit / totalInvoiced) * 100 : 0;

 let healthScore = 0;
 if (billablePercentage > 70) healthScore += 25;
 if (collectionRate > 80) healthScore += 25;
 if (margin > 30) healthScore += 25;
 if (project.status === "active") healthScore += 15;
 if (totalHours > 0) healthScore += 10;

 let status: "healthy" | "at_risk" | "critical";
 if (healthScore >= 75) status = "healthy";
 else if (healthScore >= 50) status = "at_risk";
 else status = "critical";

 const recommendations = [];
 if (billablePercentage < 70) {
 recommendations.push("Increase billable hours. Current billable ratio is low.");
 }
 if (collectionRate < 80) {
 recommendations.push("Improve invoice collection. Follow up on pending payments.");
 }
 if (margin < 30) {
 recommendations.push("Project profitability is low. Consider raising rates or reducing costs.");
 }

 return {
 project_id: projectId,
 health_score: healthScore,
 status,
 metrics: {
 total_hours: totalHours / 60,
 billable_hours: billableHours / 60,
 billable_percentage: billablePercentage,
 total_invoiced: totalInvoiced,
 paid_amount: paidInvoices,
 collection_rate: collectionRate,
 total_expenses: totalExpenses,
 profit: profit,
 margin: margin,
 },
 recommendations,
 };
 }

 async getGeneralInsights(userId: string, timeEntries: TimeEntry[], projects: Project[]): Promise<AIInsight[]> {
 const insights: AIInsight[] = [];

 const totalHours = timeEntries.reduce((sum, t) => sum + t.duration_minutes, 0) / 60;
 const avgHoursPerProject = projects.length > 0 ? totalHours / projects.length : 0;

 if (avgHoursPerProject < 2 && projects.length > 2) {
 insights.push({
 id: crypto.randomUUID(),
 user_id: userId,
 type: "project_health",
 title: "Low Time Allocation Per Project",
 description: `You're averaging only ${avgHoursPerProject.toFixed(1)} hours per project across ${projects.length} projects. Consider focusing on fewer projects or raising your rates to maintain quality.`,
 data: { avg_hours_per_project: avgHoursPerProject, total_projects: projects.length },
 confidence_score: 0.8,
 is_read: false,
 created_at: new Date().toISOString(),
 });
 }

 insights.push({
 id: crypto.randomUUID(),
 user_id: userId,
 type: "tax_alert",
 title: "Quarterly Tax Payment Due",
 description: "Your next quarterly tax payment is approaching. Review your income and expenses to estimate the correct amount.",
 data: {},
 confidence_score: 0.9,
 is_read: false,
 created_at: new Date().toISOString(),
 });

 return insights;
 }
}
