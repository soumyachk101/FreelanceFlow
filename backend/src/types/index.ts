import { z } from "zod";

// ─── Auth Types ───────────────────────────────────────────────────────────────

export const SignupSchema = z.object({
 email: z.string().email("Invalid email address"),
 password: z.string().min(8, "Password must be at least 8 characters"),
 fullName: z.string().min(1, "Full name is required"),
});

export const LoginSchema = z.object({
 email: z.string().email("Invalid email address"),
 password: z.string().min(1, "Password is required"),
});

export type SignupInput = z.infer<typeof SignupSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;

export interface AuthUser {
 id: string;
 email: string;
 full_name: string;
 created_at: string;
 updated_at: string;
}

export interface Session {
 user: AuthUser;
 access_token: string;
 refresh_token: string;
 expires_at: number;
}

// ─── Project Types ────────────────────────────────────────────────────────────

export const CreateProjectSchema = z.object({
 name: z.string().min(1, "Project name is required").max(200),
 description: z.string().max.optional(),
 client_name: z.string().max(200).optional(),
 client_email: z.string().email().optional().or(z.literal("")),
 hourly_rate: z.number().positive().optional(),
 currency: z.string().length(3).default("USD"),
 status: z.enum(["active", "completed", "on_hold", "archived"]).default("active"),
 start_date: z.string().optional(),
 end_date: z.string().optional(),
});

export const UpdateProjectSchema = CreateProjectSchema.partial();

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>;

export interface Project {
 id: string;
 user_id: string;
 name: string;
 description: string | null;
 client_name: string | null;
 client_email: string | null;
 hourly_rate: number | null;
 currency: string;
 status: string;
 start_date: string | null;
 end_date: string | null;
 total_hours: number;
 total_billed: number;
 created_at: string;
 updated_at: string;
}

// ─── Time Entry Types ─────────────────────────────────────────────────────────

export const CreateTimeEntrySchema = z.object({
 project_id: z.string().uuid(),
 description: z.string().max(500).optional(),
 start_time: z.string().datetime(),
 end_time: z.string().datetime().optional(),
 duration_minutes: z.number().int().positive().optional(),
 is_billable: z.boolean().default(true),
 tags: z.array(z.string()).optional(),
});

export const UpdateTimeEntrySchema = CreateTimeEntrySchema.partial().omit({ project_id: true });

export type CreateTimeEntryInput = z.infer<typeof CreateTimeEntrySchema>;
export type UpdateTimeEntryInput = z.infer<typeof UpdateTimeEntrySchema>;

export interface TimeEntry {
 id: string;
 user_id: string;
 project_id: string;
 description: string | null;
 start_time: string;
 end_time: string | null;
 duration_minutes: number;
 is_billable: boolean;
 tags: string[];
 created_at: string;
 updated_at: string;
 project?: Project;
}

// ─── Expense Types ────────────────────────────────────────────────────────────

export const CreateExpenseSchema = z.object({
 project_id: z.string().uuid().optional().or(z.literal("")),
 category: z.enum([
 "software",
 "hardware",
 "office",
 "travel",
 "meals",
 "education",
 "utilities",
 "insurance",
 "marketing",
 "other",
 ]),
 amount: z.number().positive("Amount must be positive"),
 currency: z.string().length(3).default("USD"),
 description: z.string().max(500).optional(),
 expense_date: z.string().datetime(),
 receipt_url: z.string().url().optional().or(z.literal("")),
 is_billable: z.boolean().default(false),
 tags: z.array(z.string()).optional(),
});

export const UpdateExpenseSchema = CreateExpenseSchema.partial();

export type CreateExpenseInput = z.infer<typeof CreateExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof UpdateExpenseSchema>;

export interface Expense {
 id: string;
 user_id: string;
 project_id: string | null;
 category: string;
 amount: number;
 currency: string;
 description: string | null;
 expense_date: string;
 receipt_url: string | null;
 is_billable: boolean;
 tags: string[];
 created_at: string;
 updated_at: string;
}

export interface ExpenseSummary {
 total: number;
 by_category: Record<string, number>;
 billable_total: number;
 non_billable_total: number;
 month_over_month_change: number;
}

// ─── Income Types ─────────────────────────────────────────────────────────────

export const CreateIncomeSchema = z.object({
 project_id: z.string().uuid().optional().or(z.literal("")),
 source: z.string().max(200),
 amount: z.number().positive("Amount must be positive"),
 currency: z.string().length(3).default("USD"),
 description: z.string().max(500).optional(),
 income_date: z.string().datetime(),
 payment_method: z
 .enum(["bank_transfer", "paypal", "stripe", "cash", "check", "other"])
 .default("bank_transfer"),
 is_recurring: z.boolean().default(false),
 recurring_interval: z.enum(["weekly", "monthly", "quarterly", "yearly"]).optional(),
 tags: z.array(z.string()).optional(),
});

export const UpdateIncomeSchema = CreateIncomeSchema.partial();

export type CreateIncomeInput = z.infer<typeof CreateIncomeSchema>;
export type UpdateIncomeInput = z.infer<typeof UpdateIncomeSchema>;

export interface Income {
 id: string;
 user_id: string;
 project_id: string | null;
 source: string;
 amount: number;
 currency: string;
 description: string | null;
 income_date: string;
 payment_method: string;
 is_recurring: boolean;
 recurring_interval: string | null;
 tags: string[];
 created_at: string;
 updated_at: string;
}

// ─── Invoice Types ────────────────────────────────────────────────────────────

export const InvoiceItemSchema = z.object({
 description: z.string().min(1, "Description is required"),
 quantity: z.number().positive().default(1),
 unit_price: z.number().positive("Unit price must be positive"),
});

export const CreateInvoiceSchema = z.object({
 project_id: z.string().uuid(),
 items: z.array(InvoiceItemSchema).min(1, "At least one item is required"),
 due_date: z.string().datetime(),
 notes: z.string().max.optional(),
 tax_rate: z.number().min(0).max(100).default(0),
 discount_rate: z.number().min(0).max(100).default(0),
 currency: z.string().length(3).default("USD"),
});

export const UpdateInvoiceSchema = CreateInvoiceSchema.partial();

export type CreateInvoiceInput = z.infer<typeof CreateInvoiceSchema>;
export type UpdateInvoiceInput = z.infer<typeof UpdateInvoiceSchema>;
export type InvoiceItem = z.infer<typeof InvoiceItemSchema>;

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

export interface Invoice {
 id: string;
 user_id: string;
 project_id: string;
 invoice_number: string;
 status: InvoiceStatus;
 items: InvoiceItem[];
 subtotal: number;
 tax_rate: number;
 tax_amount: number;
 discount_rate: number;
 discount_amount: number;
 total: number;
 currency: string;
 due_date: string;
 paid_date: string | null;
 notes: string | null;
 sent_at: string | null;
 created_at: string;
 updated_at: string;
 project?: Project;
}

// ─── Tax Estimate Types ───────────────────────────────────────────────────────

export const CreateTaxEstimateSchema = z.object({
 fiscal_year: z.number().int().min.max,
 tax_rate: z.number().min(0).max(100),
 jurisdiction: z.string().max(100).default("US"),
 includes_state_tax: z.boolean().default(false),
 state_tax_rate: z.number().min(0).max(100).optional(),
 notes: z.string().max.optional(),
});

export const UpdateTaxEstimateSchema = CreateTaxEstimateSchema.partial();

export type CreateTaxEstimateInput = z.infer<typeof CreateTaxEstimateSchema>;
export type UpdateTaxEstimateInput = z.infer<typeof UpdateTaxEstimateSchema>;

export interface TaxEstimate {
 id: string;
 user_id: string;
 fiscal_year: number;
 estimated_income: number;
 estimated_expenses: number;
 taxable_income: number;
 tax_rate: number;
 estimated_tax: number;
 effective_tax_rate: number;
 jurisdiction: string;
 includes_state_tax: boolean;
 state_tax_rate: number | null;
 notes: string | null;
 calculated_at: string;
 created_at: string;
 updated_at: string;
}

// ─── Subscription Types ───────────────────────────────────────────────────────

export type SubscriptionPlan = "free" | "pro" | "enterprise";

export interface Subscription {
 id: string;
 user_id: string;
 plan: SubscriptionPlan;
 status: string;
 stripe_customer_id: string | null;
 stripe_subscription_id: string | null;
 current_period_start: string | null;
 current_period_end: string | null;
 cancel_at_period_end: boolean;
 created_at: string;
 updated_at: string;
}

// ─── AI Insights Types ────────────────────────────────────────────────────────

export interface AIInsight {
 id: string;
 user_id: string;
 type: "rate_suggestion" | "burn_rate" | "tax_alert" | "project_health" | "cash_flow";
 title: string;
 description: string;
 data: Record<string, unknown>;
 confidence_score: number | null;
 is_read: boolean;
 created_at: string;
}

export interface RateSuggestion {
 suggested_rate: number;
 current_rate: number | null;
 reasoning: string;
 market_median: number;
}

export interface BurnRateAnalysis {
 monthly_burn: number;
 runway_months: number;
 savings: number;
 recommendations: string[];
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T> {
 success: boolean;
 data?: T;
 error?: string;
 message?: string;
}

export interface PaginatedResponse<T> {
 data: T[];
 total: number;
 page: number;
 limit: number;
 total_pages: number;
}

export interface PaginationParams {
 page?: number;
 limit?: number;
 sort_by?: string;
 sort_order?: "asc" | "desc";
}

export interface DateRangeFilter {
 start_date?: string;
 end_date?: string;
}

export interface ProjectFilter extends PaginationParams, DateRangeFilter {
 status?: string;
 client_name?: string;
}

export interface ExpenseFilter extends PaginationParams, DateRangeFilter {
 category?: string;
 project_id?: string;
 is_billable?: boolean;
 min_amount?: number;
 max_amount?: number;
}

export interface IncomeFilter extends PaginationParams, DateRangeFilter {
 source?: string;
 payment_method?: string;
 project_id?: string;
}

export interface TimeEntryFilter extends PaginationParams, DateRangeFilter {
 project_id?: string;
 is_billable?: boolean;
 tags?: string[];
}

export interface InvoiceFilter extends PaginationParams, DateRangeFilter {
 status?: string;
 project_id?: string;
}
