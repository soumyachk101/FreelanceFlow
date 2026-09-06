import { jsonCompletion } from "./openai.service";
import { Expense, Income } from "../../types";

export const SUPPORTED_TAX_REGIONS = ["US", "UK", "IN", "CA", "AU", "DE"] as const;
export type TaxRegion = (typeof SUPPORTED_TAX_REGIONS)[number];

export interface TaxAdvisorInput {
 expenses: Expense[];
 income: Income[];
 country: TaxRegion;
 currency: string;
 tax_year: number;
 marginal_rate?: number;
}

export interface TaxSuggestion {
 type: "deduction" | "credit" | "structure" | "quarterly" | "compliance";
 title: string;
 description: string;
 potential_savings: number;
 priority: "high" | "medium" | "low";
 action_required: string;
 deadline?: string;
}

function sumExpenses(expenses: Expense[]): number {
 return expenses.reduce((s, e) => s + e.amount, 0);
}

function sumIncome(income: Income[]): number {
 return income.reduce((s, i) => s + i.amount, 0);
}

function missingReceipts(expenses: Expense[]): Expense[] {
 return expenses.filter((e) => !e.receipt_url);
}

export async function generateTaxSuggestions(
 input: TaxAdvisorInput
): Promise<TaxSuggestion[]> {
 const deductibleTotal = sumExpenses(input.expenses);
 const totalIncome = sumIncome(input.income);
 const taxable = Math.max(totalIncome - deductibleTotal, 0);
 const rate = input.marginal_rate ?? 0.25;

 const quickSuggestions: TaxSuggestion[] = [];

 if (missingReceipts(input.expenses).length > 0) {
 quickSuggestions.push({
 type: "compliance",
 title: "Missing receipts detected",
 description: `${missingReceipts(input.expenses).length} expenses don't have receipt URLs attached. Upload them before year-end.`,
 potential_savings: 0,
 priority: "high",
 action_required: "Upload missing receipts",
 });
 }

 if (deductibleTotal / Math.max(totalIncome, 1) < 0.1 && totalIncome > 0) {
 quickSuggestions.push({
 type: "deduction",
 title: "Low deduction ratio",
 description: `Only ${((deductibleTotal / totalIncome) * 100).toFixed(1)}% of income is being deducted as expenses. Many freelancers miss common deductions.`,
 potential_savings: Math.round(taxable * rate * 0.05),
 priority: "medium",
 action_required: "Review common freelancer deductions",
 });
 }

 if (!process.env.OPENAI_API_KEY) return quickSuggestions;

 try {
 const systemPrompt = `You are a tax advisor for freelancers in ${input.country}. Provide practical, jurisdiction-appropriate advice. Respond with JSON only.`;
 const userPrompt = `Freelancer tax profile:
- Country: ${input.country}
- Tax year: ${input.tax_year}
- Income: ${totalIncome.toFixed(2)} ${input.currency}
- Deductible expenses: ${deductibleTotal.toFixed(2)} ${input.currency}
- Estimated taxable income: ${taxable.toFixed(2)} ${input.currency}
- Marginal rate assumption: ${(rate * 100).toFixed(1)}%

Suggest up to 5 tax saving actions. Return JSON:
{
 "suggestions": [
 {
 "type": "deduction" | "credit" | "structure" | "quarterly" | "compliance",
 "title": "string",
 "description": "string",
 "potential_savings": number,
 "priority": "high" | "medium" | "low",
 "action_required": "string",
 "deadline": "string (ISO) optional"
 }
 ]
}`;
 const parsed = await jsonCompletion<{ suggestions: TaxSuggestion[] }>([
 { role: "system", content: systemPrompt },
 { role: "user", content: userPrompt },
 ]);
 return [...quickSuggestions, ...(parsed.suggestions ?? [])];
 } catch (err) {
 console.warn("[tax-advisor] AI suggestions failed, returning quick wins only:", err);
 return quickSuggestions;
 }
}

export function estimateQuarterlyPayment(
 ytdIncome: number,
 ytdExpenses: number,
 marginalRate: number
): number {
 const taxable = Math.max(ytdIncome - ytdExpenses, 0);
 return Math.round(taxable * marginalRate);
}
