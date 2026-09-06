export interface SpendingInsight {
 id: string;
 type: "spending_trend" | "anomaly" | "budget_alert" | "saving_opportunity";
 title: string;
 description: string;
 amount?: number;
 currency?: string;
 period: string;
 severity: "info" | "warning" | "critical" | "positive";
 recommendations: string[];
 confidence_score: number;
 generated_at: string;
}

export interface ExpenseCategorization {
 expense_id: string;
 suggested_category: string;
 confidence: number;
 alternative_categories: Array<{ category: string; confidence: number }>;
 reasoning: string;
}

export interface TaxSuggestion {
 id: string;
 type: "deduction" | "credit" | "structure" | "quarterly" | "compliance";
 title: string;
 description: string;
 potential_savings: number;
 currency: string;
 priority: "high" | "medium" | "low";
 action_required: string;
 deadline?: string;
}

export interface CurrencyConversion {
 from: string;
 to: string;
 rate: number;
 amount: number;
 converted_amount: number;
 fetched_at: string;
}

export interface AIJobPayload {
 userId: string;
 jobType: "insights" | "categorize" | "tax_advice";
 params: Record<string, unknown>;
}

export interface AIJobResult {
 success: boolean;
 data?: unknown;
 error?: string;
 completed_at: string;
}
