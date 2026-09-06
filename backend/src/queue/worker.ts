import {
 Worker,
 Job,
 WorkerOptions,
} from "bullmq";
import Redis from "ioredis";
import { generateSpendingInsights, generateQuickTip } from "../services/ai/insights";
import { categorizeExpense } from "../services/ai/categorizer";
import { generateTaxSuggestions } from "../services/ai/tax-advisor";
import { convertCurrency, refreshExchangeRates } from "../services/ai/currency-converter";
import { createClient } from "@supabase/supabase-js";
import { Expense, Income } from "../types";
import { addAIJob } from "./bull-queue";

const connection = new Redis(process.env.REDIS_URL ?? {
 host: process.env.REDIS_HOST ?? "localhost",
 port: parseInt(process.env.REDIS_PORT ?? "6379", 10),
 password: process.env.REDIS_PASSWORD ?? undefined,
});

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getSupabaseAdmin() {
 if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return null;
 return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
 auth: { persistSession: false },
 });
}

const workerOptions: WorkerOptions = {
 connection,
 concurrency: parseInt(process.env.WORKER_CONCURRENCY ?? "2", 10),
 removeOnComplete: { count: 50 },
 removeOnFail: { count: 20 },
};

async function fetchExpensesAndIncome(
 userId: string,
 monthsBack: number
): Promise<{ expenses: Expense[]; income: Income[] }> {
 const admin = getSupabaseAdmin();
 if (!admin) return { expenses: [], income: [] };
 const since = new Date();
 since.setMonth(since.getMonth() - monthsBack);
 const iso = since.toISOString().split("T")[0];

 const { data: expenses } = await admin
 .from("expenses")
 .select("*")
 .eq("user_id", userId)
 .gte("expense_date", iso);

 const { data: income } = await admin
 .from("income")
 .select("*")
 .eq("user_id", userId)
 .gte("income_date", iso);

 return {
 expenses: (expenses as unknown as Expense[]) ?? [],
 income: (income as unknown as Income[]) ?? [],
 };
}

const insightsWorker = new Worker(
 "ai:insights",
 async (job: Job) => {
 const { userId, monthsBack = 3 } = job.data;
 job.updateProgress(10);
 const { expenses, income } = await fetchExpensesAndIncome(userId, monthsBack);
 job.updateProgress(40);

 const currency = "USD";
 const insights = await generateSpendingInsights({ expenses, income, currency, monthsBack });
 job.updateProgress(80);

 const tip = await generateQuickTip({ expenses, income, currency, monthsBack });

 const admin = getSupabaseAdmin();
 if (admin && insights.length > 0) {
 const records = insights.map((ins) => ({
 user_id: userId,
 type: "expense_analysis" as const,
 title: ins.title,
 description: ins.description,
 data: {
 period: ins.period,
 severity: ins.severity,
 recommendations: ins.recommendations,
 } as Record<string, unknown>,
 confidence_score: ins.confidence_score,
 created_at: new Date().toISOString(),
 }));

 await admin.from("insights").insert(records);
 }

 job.updateProgress(100);
 return { insights, tip };
 },
 workerOptions
);

const categorizeWorker = new Worker(
 "ai:categorize",
 async (job: Job) => {
 const { expense_ids } = job.data;
 const admin = getSupabaseAdmin();

 let expenses: Expense[] = [];
 if (admin && expense_ids.length > 0) {
 const { data } = await admin
 .from("expenses")
 .select("*")
 .in("id", expense_ids);
 expenses = (data as unknown as Expense[]) ?? [];
 }

 const results = [];
 for (let i = 0; i < expenses.length; i++) {
 const exp = expenses[i];
 const cat = await categorizeExpense({
 description: exp.description,
 vendor: exp.vendor,
 amount: exp.amount,
 currency: exp.currency,
 });

 if (admin) {
 await admin
 .from("expenses")
 .update({ category: cat.suggested_category })
 .eq("id", exp.id);
 }

 results.push({ ...cat, expense_id: exp.id });
 job.updateProgress(Math.round(((i + 1) / expenses.length) * 100));
 }

 return { categorized: results };
 },
 workerOptions
);

const taxWorker = new Worker(
 "ai:tax",
 async (job: Job) => {
 const { tax_year, country, userId, marginal_rate = 0.25 } = job.data;
 const { expenses, income } = await fetchExpensesAndIncome(userId, 12);
 job.updateProgress(30);

 const suggestions = await generateTaxSuggestions({
 expenses,
 income,
 country: country as "US" | "UK" | "IN" | "CA" | "AU" | "DE",
 currency: "USD",
 tax_year,
 marginal_rate,
 });
 job.updateProgress(70);

 const totalPotential = suggestions.reduce(
 (s, g) => s + (g.potential_savings ?? 0),
 0
 );

 const admin = getSupabaseAdmin();
 if (admin) {
 await admin.from("tax_estimates").upsert({
 user_id: userId,
 tax_year,
 estimated_income: income.reduce((s, i) => s + i.amount, 0),
 estimated_expenses: expenses.reduce((s, e) => s + e.amount, 0),
 estimated_tax: Math.max(
 income.reduce((s, i) => s + i.amount, 0) -
 expenses.reduce((s, e) => s + e.amount, 0),
 0
 ),
 effective_rate: marginal_rate,
 currency: "USD",
 breakdown: suggestions.map((s) => ({
 category: s.type,
 amount: s.potential_savings,
 rate: marginal_rate,
 tax_amount: s.potential_savings,
 })),
 notes: suggestions.map((s) => s.title).join("; "),
 created_at: new Date().toISOString(),
 updated_at: new Date().toISOString(),
 });
 }

 job.updateProgress(100);
 return { suggestions, total_potential_savings: totalPotential };
 },
 workerOptions
);

async function scheduleRecurringJobs() {
 const EVERY_DAY = "0 6 * * *";

 await addAIJob("ai:insights", { userId: "all", monthsBack: 3 }, {
 repeat: { pattern: EVERY_DAY },
 removeOnComplete: true,
 });

 await addAIJob("ai:tax", { userId: "all", tax_year: new Date().getFullYear() }, {
 repeat: { pattern: "0 0 1 4 *" },
 removeOnComplete: true,
 });
}

if (process.env.AUTO_SCHEDULE_JOBS === "true") {
 scheduleRecurringJobs().catch((err) =>
 console.error("[worker] Failed to schedule recurring jobs:", err)
 );
}

const gracefulShutdown = async () => {
 console.log("[worker] Shutting down...");
 await Promise.all([insightsWorker.close(), categorizeWorker.close(), taxWorker.close()]);
 await connection.quit();
 process.exit(0);
};

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);

console.log(
 `[worker] Started (concurrency=${workerOptions.concurrency}, autoSchedule=${process.env.AUTO_SCHEDULE_JOBS ?? "false"})`
);
