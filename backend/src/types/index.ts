export interface Profile {
 id: string;
 userId: string;
 email: string;
 firstName: string | null;
 lastName: string | null;
 company: string | null;
 phone: string | null;
 address: string | null;
 city: string | null;
 state: string | null;
 zipCode: string | null;
 country: string;
 currency: string;
 timezone: string;
 avatarUrl: string | null;
 plan: string;
 createdAt: Date;
 updatedAt: Date;
}

export interface CreateProfileInput {
 userId: string;
 email: string;
 firstName?: string;
 lastName?: string;
 company?: string;
 phone?: string;
 address?: string;
 city?: string;
 state?: string;
 zipCode?: string;
 country?: string;
 currency?: string;
 timezone?: string;
 avatarUrl?: string;
 plan?: string;
}

export interface UpdateProfileInput {
 firstName?: string;
 lastName?: string;
 company?: string;
 phone?: string;
 address?: string;
 city?: string;
 state?: string;
 zipCode?: string;
 country?: string;
 currency?: string;
 timezone?: string;
 avatarUrl?: string;
 plan?: string;
}

export interface Project {
 id: string;
 profileId: string;
 name: string;
 description: string | null;
 clientId: string | null;
 status: string;
 budget: number | null;
 currency: string;
 hourlyRate: number | null;
 startDate: Date | null;
 endDate: Date | null;
 createdAt: Date;
 updatedAt: Date;
}

export interface CreateProjectInput {
 name: string;
 description?: string;
 clientId?: string;
 status?: string;
 budget?: number;
 currency?: string;
 hourlyRate?: number;
 startDate?: string;
 endDate?: string;
}

export interface UpdateProjectInput {
 name?: string;
 description?: string;
 clientId?: string;
 status?: string;
 budget?: number;
 currency?: string;
 hourlyRate?: number;
 startDate?: string;
 endDate?: string;
}

export interface TimeEntry {
 id: string;
 profileId: string;
 projectId: string;
 description: string | null;
 startTime: Date;
 endTime: Date | null;
 duration: number | null;
 billable: boolean;
 hourlyRate: number | null;
 tags: string[];
 createdAt: Date;
 updatedAt: Date;
}

export interface CreateTimeEntryInput {
 projectId: string;
 description?: string;
 startTime: string;
 endTime?: string;
 billable?: boolean;
 hourlyRate?: number;
 tags?: string[];
}

export interface UpdateTimeEntryInput {
 description?: string;
 endTime?: string;
 duration?: number;
 billable?: boolean;
 hourlyRate?: number;
 tags?: string[];
}

export interface Invoice {
 id: string;
 profileId: string;
 projectId: string;
 invoiceNumber: string;
 status: string;
 currency: string;
 subtotal: number;
 taxRate: number;
 taxAmount: number;
 discount: number;
 total: number;
 paidAt: Date | null;
 dueDate: Date | null;
 sentAt: Date | null;
 notes: string | null;
 lineItems: LineItem[];
 createdAt: Date;
 updatedAt: Date;
}

export interface LineItem {
 id: string;
 description: string;
 quantity: number;
 rate: number;
 amount: number;
}

export interface CreateInvoiceInput {
 projectId: string;
 invoiceNumber: string;
 currency?: string;
 taxRate?: number;
 discount?: number;
 dueDate?: string;
 notes?: string;
 lineItems?: LineItem[];
}

export interface UpdateInvoiceInput {
 status?: string;
 taxRate?: number;
 discount?: number;
 dueDate?: string;
 notes?: string;
 lineItems?: LineItem[];
}

export interface Expense {
 id: string;
 profileId: string;
 categoryId: string;
 amount: number;
 currency: string;
 description: string | null;
 vendor: string | null;
 date: Date;
 receiptUrl: string | null;
 tags: string[];
 createdAt: Date;
 updatedAt: Date;
}

export interface CreateExpenseInput {
 categoryId: string;
 amount: number;
 currency?: string;
 description?: string;
 vendor?: string;
 date?: string;
 receiptUrl?: string;
 tags?: string[];
}

export interface UpdateExpenseInput {
 categoryId?: string;
 amount?: number;
 currency?: string;
 description?: string;
 vendor?: string;
 date?: string;
 receiptUrl?: string;
 tags?: string[];
}

export interface Income {
 id: string;
 profileId: string;
 categoryId: string;
 amount: number;
 currency: string;
 description: string | null;
 source: string | null;
 date: Date;
 invoiceId: string | null;
 tags: string[];
 createdAt: Date;
 updatedAt: Date;
}

export interface CreateIncomeInput {
 categoryId: string;
 amount: number;
 currency?: string;
 description?: string;
 source?: string;
 date?: string;
 invoiceId?: string;
 tags?: string[];
}

export interface UpdateIncomeInput {
 categoryId?: string;
 amount?: number;
 currency?: string;
 description?: string;
 source?: string;
 date?: string;
 invoiceId?: string;
 tags?: string[];
}

export interface Category {
 id: string;
 profileId: string;
 name: string;
 type: 'expense' | 'income';
 color: string;
 icon: string | null;
 isDefault: boolean;
 createdAt: Date;
 updatedAt: Date;
}

export interface CreateCategoryInput {
 name: string;
 type: 'expense' | 'income';
 color?: string;
 icon?: string;
}

export interface UpdateCategoryInput {
 name?: string;
 color?: string;
 icon?: string;
}

export interface TaxEstimate {
 id: string;
 profileId: string;
 year: number;
 quarter: number;
 estimatedTax: number;
 taxableIncome: number;
 deductions: number;
 taxRate: number;
 filingStatus: string | null;
 state: string | null;
 notes: string | null;
 isReviewed: boolean;
 generatedAt: Date;
 updatedAt: Date;
}

export interface CreateTaxEstimateInput {
 year: number;
 quarter?: number;
 estimatedTax?: number;
 taxableIncome?: number;
 deductions?: number;
 taxRate?: number;
 filingStatus?: string;
 state?: string;
 notes?: string;
 isReviewed?: boolean;
}

export interface Insight {
 id: string;
 profileId: string;
 type: string;
 title: string;
 description: string | null;
 data: Record<string, unknown>;
 priority: string;
 isDismissed: boolean;
 actionRequired: boolean;
 generatedAt: Date;
 updatedAt: Date;
}

export interface Subscription {
 id: string;
 profileId: string;
 plan: string;
 status: string;
 stripeCustomerId: string | null;
 stripePriceId: string | null;
 currentPeriodStart: Date;
 currentPeriodEnd: Date;
 cancelAtPeriodEnd: boolean;
 createdAt: Date;
 updatedAt: Date;
}

export interface WebhookEvent {
 id: string;
 source: string;
 eventId: string;
 eventType: string;
 payload: Record<string, unknown>;
 processed: boolean;
 error: string | null;
 createdAt: Date;
 updatedAt: Date;
}

// Auth
export interface SupabaseUser {
 id: string;
 email: string;
 emailConfirmed: boolean;
 userMetadata: Record<string, unknown>;
 appMetadata: Record<string, unknown>;
}

export interface AuthPayload {
 userId: string;
 email: string;
}

export interface AuthenticatedRequest {
 user?: AuthPayload;
}

// API Responses
export interface ApiResponse<T = unknown> {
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
 totalPages: number;
}

export interface TimeSummary {
 totalDuration: number;
 billableDuration: number;
 nonBillableDuration: number;
 entries: TimeEntry[];
}

export interface ProjectProfitability {
 projectId: string;
 projectName: string;
 revenue: number;
 cost: number;
 profit: number;
 margin: number;
 hoursLogged: number;
 billableAmount: number;
}

export interface FinancialSummary {
 totalIncome: number;
 totalExpenses: number;
 netIncome: number;
 byCategory: Array<{ categoryId: string; categoryName: string; amount: number }>;
}

export interface InvoiceSummary {
 totalInvoices: number;
 paidInvoices: number;
 draftInvoices: number;
 overdueInvoices: number;
 totalRevenue: number;
 outstandingAmount: number;
}
