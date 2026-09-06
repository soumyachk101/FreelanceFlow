import { jsonCompletion } from "./openai.service";

export const EXPENSE_CATEGORIES = [
 "software",
 "hardware",
 "office",
 "travel",
 "marketing",
 "utilities",
 "insurance",
 "professional_services",
 "other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface CategorizationInput {
 description: string;
 vendor?: string;
 amount?: number;
 currency?: string;
}

export interface CategorizationResult {
 suggested_category: ExpenseCategory;
 confidence: number;
 alternative_categories: Array<{ category: ExpenseCategory; confidence: number }>;
 reasoning: string;
}

const KEYWORD_HINTS: Record<ExpenseCategory, string[]> = {
 software: ["saas", "subscription", "license", "github", "figma", "notion", "slack"],
 hardware: ["macbook", "laptop", "monitor", "keyboard", "mouse", "ssd"],
 office: ["desk", "chair", "lamp", "supplies"],
 travel: ["flight", "hotel", "airbnb", "uber", "lyft", "taxi", "train"],
 marketing: ["ads", "campaign", "seo", "newsletter", "promotion"],
 utilities: ["internet", "phone", "electricity", "water"],
 insurance: ["insurance", "liability", "health"],
 professional_services: ["accountant", "lawyer", "consultant", "bookkeeper"],
 other: [],
};

function heuristicCategorize(input: CategorizationInput): ExpenseCategory {
 const text = `${input.description} ${input.vendor ?? ""}`.toLowerCase();
 for (const category of EXPENSE_CATEGORIES) {
 if (category === "other") continue;
 for (const keyword of KEYWORD_HINTS[category]) {
 if (text.includes(keyword)) return category;
 }
 }
 return "other";
}

export async function categorizeExpense(
 input: CategorizationInput
): Promise<CategorizationResult> {
 const fallback: CategorizationResult = {
 suggested_category: heuristicCategorize(input),
 confidence: 0.4,
 alternative_categories: [],
 reasoning: "Heuristic fallback (no AI match)",
 };

 if (!process.env.OPENAI_API_KEY) return fallback;

 try {
 const systemPrompt = `You categorize freelancer expenses. Respond only with valid JSON.`;
 const userPrompt = `Categorize this expense:
${JSON.stringify(input)}

Allowed categories: ${EXPENSE_CATEGORIES.join(", ")}

Return JSON:
{
 "suggested_category": "category",
 "confidence": 0..1,
 "alternative_categories": [{"category":"...","confidence":0..1}],
 "reasoning": "short string"
}`;
 const parsed = await jsonCompletion<CategorizationResult>([
 { role: "system", content: systemPrompt },
 { role: "user", content: userPrompt },
 ]);

 if (!EXPENSE_CATEGORIES.includes(parsed.suggested_category)) {
 return fallback;
 }
 return parsed;
 } catch (err) {
 console.warn("[categorizer] AI categorization failed, using heuristic:", err);
 return fallback;
 }
}

export async function categorizeBatch(
 inputs: CategorizationInput[]
): Promise<CategorizationResult[]> {
 return Promise.all(inputs.map((i) => categorizeExpense(i)));
}
