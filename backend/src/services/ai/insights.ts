import { chatCompletion, jsonCompletion } from "./openai.service";
import { Expense, Income, Insight } from "../../types";

export interface InsightInput {
 expenses: Expense[];
 income: Income[];
 currency: string;
 monthsBack?: number;
}

export interface SpendingInsightData {
 title: string;
 description: string;
 period: string;
 severity: "info" | "warning" | "critical" | "positive";
 recommendations: string[];
 confidence_score: number;
}

function buildSummary(input: InsightInput): string {
 const months = input.monthsBack ?? 3;
 const totalExpenses = input.expenses.reduce((s, e) => s + e.amount, 0);
 const totalIncome = input.income.reduce((s, i) => s + i.amount, 0);
 const byCategory = input.expenses.reduce<Record<string, number>>((acc, e) => {
 acc[e.category] = (acc[e.category] ?? 0) + e.amount;
 return acc;
 }, {});
 return [
 `Period: last ${months} months`,
 `Currency: ${input.currency}`,
 `Total expenses: ${totalExpenses.toFixed(2)}`,
 `Total income: ${totalIncome.toFixed(2)}`,
 `Expense category breakdown:`,
 ...Object.entries(byCategory).map(([k, v]) => ` - ${k}: ${v.toFixed(2)}`),
 ].join("\n");
}

export async function generateSpendingInsights(
 input: InsightInput
): Promise<SpendingInsightData[]> {
 const summary = buildSummary(input);
 const systemPrompt = `You are a personal finance analyst for freelancers. You turn raw spending data into clear, actionable insights. Always respond with valid JSON only.`;
 const userPrompt = `Analyze the following freelancer financial summary and produce up to 5 insights.

${summary}

Return a JSON object of the form:
{
 "insights": [
 {
 "title": "string",
 "description": "string (2-3 sentences)",
 "period": "string",
 "severity": "info" | "warning" | "critical" | "positive",
 "recommendations": ["string"],
 "confidence_score": number between 0 and 1
 }
 ]
}`;

 const result = await jsonCompletion<{ insights: SpendingInsightData[] }>([
 { role: "system", content: systemPrompt },
 { role: "user", content: userPrompt },
 ]);
 return result.insights ?? [];
}

export async function generateQuickTip(input: InsightInput): Promise<string> {
 const summary = buildSummary(input);
 return chatCompletion([
 {
 role: "system",
 content:
 "You are a friendly financial coach for freelancers. Keep responses under 80 words and pragmatic.",
 },
 {
 role: "user",
 content: `Give one short, actionable tip for this freelancer based on:\n${summary}`,
 },
 });
}

export function toInsightRecords(
 data: SpendingInsightData[],
 userId: string
): Partial<Insight>[] {
 return data.map((d) => ({
 user_id: userId,
 type: "expense_analysis" as const,
 title: d.title,
 description: d.description,
 data: {
 period: d.period,
 severity: d.severity,
 recommendations: d.recommendations,
 } as Record<string, unknown>,
 confidence_score: d.confidence_score,
 }));
}
