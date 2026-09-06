# FreelanceFlow — Backend Architecture

## Stack Overview

| Layer | Technology | Rationale |
|---|---|---|
| Runtime | Node.js 22 / TypeScript | Type-safe, large ecosystem, Vercel Edge Function compatible |
| Framework | Hono | Ultra-lightweight (< 100 KB), Edge-compatible, built-in Zod validation |
| ORM | Drizzle ORM | SQL-like syntax, end-to-end type safety, lightweight |
| Database | PostgreSQL (Supabase) | RLS-native, managed, realtime-capable |
| Cache | Upstash Redis | Edge-compatible Redis, HTTP-based (no TCP), generous free tier |
| Auth | Supabase Auth | JWT-based, social providers, built-in email confirmation |
| Queue | Supabase pg_cron + Edge Functions | Lightweight cron for scheduled jobs; no separate worker process |
| Email | Resend | Developer-friendly, great free tier, webhook support |
| PDF | @react-pdf/renderer | Declarative React PDF templates |
| Payments | Stripe SDK + PayPal SDK | Industry standard; webhooks handled at Edge |
| Currency | exchangerate.host (free) + openexchangerates.org (fallback) | Hourly rates; cached 1 hour in Redis |
| Hosting | Vercel (Edge Functions) + Supabase (DB) | Zero-config deployment; Edge Functions for global latency |
| Monitoring | Vercel Analytics + Sentry | Error tracking + performance |

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│ CLIENT (Next.js / Mobile) │
│ │
│ ┌──────────────┐ ┌──────────────┐ ┌─────────────────────────┐ │
│ │ Dashboard │ │ Time Tracker│ │ Invoice / PDF View │ │
│ │ Page │ │ Widget │ │ │ │
│ └──────┬───────┘ └──────┬───────┘ └───────────┬─────────────┘ │
│ │ │ │ │
└──────────┼───────────────────┼────────────────────────┼─────────────────┘
 │ │ │
 ▼ ▼ ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ API LAYER (Hono / Edge Functions) │
│ │
│ ┌─────────────────────────────────────────────────────────────────┐ │
│ │ ROUTER (Hono App) │ │
│ │ │ │
│ │ POST /auth/* → Supabase Auth (signup, login, reset) │ │
│ │ GET /profiles/me → ProfileService │ │
│ │ GET /projects → ProjectService │ │
│ │ POST /time-entries → TimeEntryService │ │
│ │ GET /invoices → InvoiceService │ │
│ │ GET /tax-estimates → TaxEngine.generate() │ │
│ │ POST /insights → InsightService.queueGeneration() │ │
│ │ POST /webhooks/stripe → StripeWebhookHandler │ │
│ │ ... │ │
│ └──────────────────────────────┬──────────────────────────────────┘ │
│ │ │
│ ┌──────────────────────────────▼──────────────────────────────────┐ │
│ │ MIDDLEWARE CHAIN │ │
│ │ │ │
│ │ authGuard() → validate JWT, attach user_id to c.req │ │
│ │ rateLimiter() → Redis-backed per-user/IP throttle │ │
│ │ corsHandler() → configured origins │ │
│ │ errorHandler() → unified error responses │ │
│ └──────────────────────────────┬──────────────────────────────────┘ │
│ │ │
└──────────────────────────────────┼───────────────────────────────────────┘
 │
 ┌─────────────────────────┼─────────────────────────┐
 ▼ ▼ ▼
┌──────────────────┐ ┌──────────────────────┐ ┌──────────────────┐
│ SERVICE LAYER │ │ JOB QUEUE │ │ EXTERNAL APIs │
│ (Business Logic)│ │ (Redis + pg_cron) │ │ │
│ │ │ │ │ ┌────────────┐ │
│ ProfileService │ │ • insight_gen │ │ │ Stripe │ │
│ ProjectService │ │ • tax_calc │ │ │ PayPal │ │
│ TimeEntryService │ │ • currency_refresh │ │ │ Resend │ │
│ InvoiceService │ │ • pdf_generation │ │ │ ExRate API │ │
│ ExpenseService │ │ • dashboard_refresh │ │ └────────────┘ │
│ TaxEngine │ │ │ │ │
│ InsightService │ │ │ │ │
│ CurrencyService │ │ │ │ │
│ PdfService │ │ │ │ │
│ WebhookService │ │ │ │ │
└────────┬──────────┘ └──────────┬───────────┘ └────────┬─────────┘
 │ │ │
 ▼ ▼ │
┌──────────────────┐ ┌──────────────────────┐ │
│ DRIZZLE ORM │ │ Upstash Redis │ │
│ (Query Builder)│ │ (Cache / Queue) │ │
│ │ │ │ │
│ SELECT/INSERT/ │ │ • Rate limits │ │
│ UPDATE/DELETE │ │ • Currency cache │ │
│ Type-safe SQL │ │ • Job scheduling │ │
│ Migrations │ │ • Session cache │ │
└────────┬──────────┘ └──────────────────────┘ │
 │ │
 ▼ │
┌──────────────────────────────────────────────────────────────┘
│ DATABASE LAYER │
│ (Supabase / PostgreSQL) │
│ │
│ • All tables (see DATABASE_SCHEMA.md) │
│ • RLS policies enforced │
│ • pg_cron for scheduled jobs │
│ • pgvector (future: semantic search on expenses/insights) │
└──────────────────────────────────────────────────────────────────┘
```

---

## Directory Structure

```
src/
├── index.ts # Hono app entry, mounts routes
├── middleware/
│ ├── authGuard.ts # Supabase JWT validation
│ ├── rateLimiter.ts # Redis-backed rate limiting
│ ├── cors.ts # CORS configuration
│ └── errorHandler.ts # Unified error responses
├── routes/
│ ├── auth.ts # Signup, login, password reset
│ ├── profiles.ts # CRUD for /profiles/me
│ ├── projects.ts # CRUD for /projects
│ ├── timeEntries.ts # CRUD for /time-entries
│ ├── invoices.ts # CRUD for /invoices + send + pdf
│ ├── expenses.ts # CRUD for /expenses
│ ├── income.ts # CRUD for /income
│ ├── categories.ts # CRUD for /categories
│ ├── taxEstimates.ts # CRUD for /tax-estimates + generate
│ ├── insights.ts # CRUD for /insights + regenerate
│ ├── subscriptions.ts # Upgrade, cancel, portal
│ ├── currencyRates.ts # GET/POST /currency-rates
│ └── webhooks.ts # POST /webhooks/stripe, /paypal
├── services/
│ ├── profileService.ts # Profile read/update logic
│ ├── projectService.ts # Project CRUD + analytics
│ ├── timeEntryService.ts # Time entry CRUD + bulk import
│ ├── invoiceService.ts # Invoice CRUD + send email
│ ├── expenseService.ts # Expense CRUD + OCR integration
│ ├── incomeService.ts # Income CRUD + reconciliation
│ ├── taxEngine.ts # Multi-country tax calculation
│ ├── insightService.ts # AI insight generation + queue
│ ├── currencyService.ts # Fetching + caching exchange rates
│ ├── pdfService.ts # PDF generation (invoice/report)
│ └── webhookService.ts # Stripe & PayPal event handlers
├── lib/
│ ├── db.ts # Drizzle client initialization
│ ├── redis.ts # Upstash Redis client
│ ├── schema.ts # Drizzle table definitions
│ ├── validation.ts # Zod schemas for all endpoints
│ ├── logger.ts # Pino logger
│ ├── errors.ts # AppError class + error codes
│ ├── env.ts # Env variable types (zod)
│ ├── supabaseClient.ts # Supabase admin + anon clients
│ └── utils.ts # Misc helpers (currency formatting, etc.)
├── workers/
│ ├── insightGenerator.ts # Async insight generation job
│ ├── taxCalculator.ts # Async tax calculation job
│ └── invoicePdfGenerator.ts # Async PDF generation job
├── migrations/
│ └── 0001_initial.sql # Drizzle push output
├── types/
│ ├── api.ts # Request/response type definitions
│ ├── db.ts # Generated Drizzle types
│ └── insight.ts # Insight payload types
└── scripts/
 ├── seed.ts # Seed script (sample data)
 ├── refreshDashboard.ts # Manual dashboard refresh
 └── currencyRefresh.ts # Manual currency rate refresh
```

---

## Service Layer Design

### Principles

1. **Each service is a plain class** — no framework magic, pure functions with typed inputs/outputs.
2. **Services call each other** — e.g. `InvoiceService.send()` calls `EmailService.sendInvoice()`.
3. **Database access through Drizzle** — raw SQL for complex analytics; Drizzle builder for CRUD.
4. **All errors are `AppError` instances** — caught by `errorHandler` middleware.

### AppError Class

```typescript
// lib/errors.ts
export class AppError extends Error {
 constructor(
 public statusCode: number,
 public code: string,
 message: string,
 public details?: Record<string, unknown>
 ) {
 super(message);
 this.name = 'AppError';
 }
}

export const NotFound = (resource: string) =>
 new AppError(404, 'NOT_FOUND', `${resource} not found`);
export const Forbidden = () =>
 new AppError(403, 'FORBIDDEN', 'You do not have access to this resource');
export const ValidationError = (message: string, details?: Record<string, unknown>) =>
 new AppError(400, 'VALIDATION_ERROR', message, details);
```

### Service Pattern Example: TimeEntryService

```typescript
// services/timeEntryService.ts
import { db } from '../lib/db';
import { timeEntries, projects } from '../lib/schema';
import { eq, and, gte, lte, desc } from 'drizzle-orm';
import { NotFound, ValidationError } from '../lib/errors';

export class TimeEntryService {
 async list(userId: string, filters: {
 projectId?: string;
 startDate?: string;
 endDate?: string;
 billable?: boolean;
 cursor?: string;
 limit?: number;
 }) {
 const limit = filters.limit ?? 20;
 const conditions = [eq(timeEntries.userId, userId)];
 if (filters.projectId) conditions.push(eq(timeEntries.projectId, filters.projectId));
 if (filters.startDate) conditions.push(gte(timeEntries.date, filters.startDate));
 if (filters.endDate) conditions.push(lte(timeEntries.date, filters.endDate));
 if (filters.billable !== undefined) conditions.push(eq(timeEntries.billable, filters.billable));

 let query = db.select().from(timeEntries)
 .where(and(...conditions))
 .orderBy(desc(timeEntries.date), desc(timeEntries.createdAt))
 .limit(limit + 1);

 if (filters.cursor) {
 // Use created_at + id as cursor (avoid expensive OFFSET)
 query = query.where(and(
 and(...conditions),
 // simplified; in practice use composite cursor
 ));
 }

 const rows = await query;
 const hasMore = rows.length > limit;
 const data = hasMore ? rows.slice(0, -1) : rows;
 return { data, cursor: hasMore ? rows[rows.length - 2]?.id : null, hasMore };
 }

 async create(userId: string, input: CreateTimeEntryInput) {
 const project = await db.select().from(projects)
 .where(eq(projects.id, input.projectId)).get();
 if (!project || project.userId !== userId) throw NotFound('Project');

 const [entry] = await db.insert(timeEntries).values({
 userId,
 projectId: input.projectId,
 description: input.description,
 hours: input.hours,
 date: input.date,
 billable: input.billable ?? true,
 }).returning();

 // Trigger insight regeneration (async, fire-and-forget)
 InsightService.queueRegeneration(userId).catch(() => {});

 return entry;
 }

 async bulkCreate(userId: string, entries: CreateTimeEntryInput[]) {
 const values = entries.map(e => ({ ...e, userId }));
 const created = await db.insert(timeEntries).values(values).returning();
 return created;
 }
}
```

### Cross-Service Communication

Services call each other directly. No message broker is needed at this scale.

```typescript
// Example: InvoiceService.send() triggers email
import { EmailService } from './emailService';

async send(invoiceId: string) {
 const invoice = await this.get(invoiceId);
 await EmailService.sendInvoice(invoice.clientEmail, invoice);
 await this.update(invoiceId, { status: 'sent' });
 return invoice;
}
```

---

## AI Insight Generation Service

### Overview

The InsightService runs asynchronously — it never blocks an API response.
Insights are generated in two modes:
1. **Event-driven** — queued after specific actions (time entry created, expense added).
2. **Scheduled** — nightly cron job generates all insights for active users.

### Architecture

```
┌─────────────────┐ ┌──────────────────────────────────────────────┐
│ API Endpoint / │ │ pg_cron (nightly 3:00 AM UTC) │
│ Event Trigger │ │ │
│ │ │ SELECT user_id FROM auth.users │
│ insightService │────▶│ WHERE onboarding_completed │
│ .queueRegen() │ │ AND last_insight_at < NOW() - INTERVAL '1d' │
└─────────────────┘ └───────────────┬──────────────────────────────┘
 │
 ▼
 ┌───────────────────────────┐
 │ insightGenerator worker │
 │ (Edge Function / worker) │
 └───────────┬───────────────┘
 │
 ┌─────────────┼──────────────┐
 ▼ ▼ ▼
 ┌──────────────┐ ┌──────────┐ ┌──────────────┐
 │ Spending │ │ Earning │ │ Anomaly │
 │ Analyzer │ │Analyzer │ │ Detector │
 └──────┬───────┘ └────┬─────┘ └──────┬───────┘
 │ │ │
 └──────────────┼──────────────┘
 ▼
 ┌──────────────────────┐
 │ Anthropic Claude │
 │ (client API) │
 │ Prompt: JSON rules │
 └──────────┬───────────┘
 │
 ▼
 ┌──────────────────────┐
 │ Structured JSON │
 │ Insight Response │
 └──────────┬───────────┘
 │
 ▼
 ┌──────────────────────┐
 │ db.insert(insights) │
 └──────────────────────┘
```

### InsightGenerator Worker

```typescript
// workers/insightGenerator.ts
import Anthropic from '@anthropic-ai/sdk';
import { db } from '../lib/db';
import { insights, timeEntries, invoices, expenses, projects } from '../lib/schema';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface InsightInput {
 userId: string;
 spendingData: MonthlySpend[];
 earningsData: MonthlyEarnings[];
 timeData: { totalHours: number; billableHours: number };
 invoiceData: { outstanding: number; overdue: number };
 projectData: ProjectHealth[];
}

const INSIGHT_PROMPT = `You are a financial analyst AI for freelancers.
Given the following JSON data about a freelancer's finances, generate 3-5 actionable insights.

Each insight must follow this JSON structure:
{
 "type": "spending_pattern" | "earning_opportunity" | "tax_suggestion" | "budget_alert" | "client_health" | "projection" | "anomaly",
 "title": "Short actionable title (max 80 chars)",
 "description": "1-2 sentence explanation with specific numbers",
 "severity": "info" | "warning" | "critical",
 "data": { /* structured data supporting the insight */ }
}

Input data:
{{INPUT}}

Respond ONLY with a valid JSON array of insights. No markdown, no preamble.`;

export async function generateInsightsForUser(userId: string): Promise<void> {
 // 1. Fetch user data
 const [spendingData, earningsData, projectHealth, invoiceOutstanding] =
 await Promise.all([
 getMonthlySpending(userId),
 getMonthlyEarnings(userId),
 getProjectHealth(userId),
 getInvoiceOutstanding(userId),
 ]);

 const input: InsightInput = {
 userId,
 spendingData,
 earningsData,
 timeData: await getTimeSummary(userId),
 invoiceData: invoiceOutstanding,
 projectData: projectHealth,
 };

 // 2. Call Claude
 const response = await anthropic.messages.create({
 model: 'claude-3-5-haiku-20241022', // or opus for critical insights
 max_tokens: 2048,
 messages: [
 { role: 'user', content: INSIGHT_PROMPT.replace('{{INPUT}}', JSON.stringify(input)) }
 ],
 });

 const content = response.content[0].type === 'text'
 ? response.content[0].text
 : '[]';
 const parsed = JSON.parse(content);

 // 3. Purge old insights, insert new ones
 await db.delete(insights).where(eq(insights.userId, userId));

 for (const insight of parsed) {
 await db.insert(insights).values({
 userId,
 type: insight.type,
 title: insight.title,
 description: insight.description,
 severity: insight.severity,
 data: insight.data ?? {},
 generatedAt: new Date(),
 expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
 });
 }
}

// Helper data fetchers (implement with Drizzle queries)
async function getMonthlySpending(userId: string): Promise<MonthlySpend[]> { ... }
async function getMonthlyEarnings(userId: string): Promise<MonthlyEarnings[]> { ... }
async function getProjectHealth(userId: string): Promise<ProjectHealth[]> { ... }
async function getInvoiceOutstanding(userId: string): Promise<InvoiceOutstanding> { ... }
async function getTimeSummary(userId: string): Promise<TimeSummary> { ... }
```

### Insight Types Reference

| Type | Trigger Condition | Model | Actionable Example |
|---|---|---|---|
| `spending_pattern` | Expense spike > 2x rolling 30-day avg | Haiku | "Your software costs jumped 3x this month. Consider annual plans to save ~$180/yr." |
| `earning_opportunity` | Rate < market average for category | Haiku | "You're billing $80/hr but peers charge $120/hr for React. Consider a rate review." |
| `tax_suggestion` | Estimated quarterly tax vs income ratio | Haiku | "Set aside $1,200/mo for taxes. Current savings rate is only 18% (target: 30%)." |
| `budget_alert` | Project burn rate > 80% of budget | Haiku | "CloudMetrics project: 82% budget consumed with 3 weeks remaining." |
| `client_health` | Client payment > 14 days overdue | Haiku | "ShopVibe Inc. invoice is 18 days overdue. Consider a follow-up or late fee." |
| `projection` | Cash runway calculation | Haiku | "At current burn, you have 4.2 months of runway. Consider lining up a new client." |
| `anomaly` | Statistical outlier (Z-score > 2) | Haiku | "Single expense of $450 is 15x your typical office supply cost. Verify this charge." |

---

## Tax Calculation Engine (Multi-Country)

### Architecture

```
┌──────────────────────────────────────────────────────────────┐
│ TaxEstimateService.generate() │
│ │
│ Step 1: Validate inputs (quarter, year, country_code) │
│ ↓ │
│ Step 2: Fetch financial data for quarter │
│ • totalIncome = SUM(income WHERE date IN Q) │
│ • totalExpenses = SUM(expenses WHERE date IN Q) │
│ • totalDeductions = getDeductions(user, Q) │
│ ↓ │
│ Step 3: Apply country tax rules │
│ switch(country_code) { case 'US': ... case 'CA': ... }│
│ ↓ │
│ Step 4: Compute taxable income = totalIncome - deductions │
│ ↓ │
│ Step 5: Apply progressive tax brackets │
│ ↓ │
│ Step 6: Store in tax_estimates table │
│ ↓ │
│ Step 7: Queue insight for tax suggestion │
└──────────────────────────────────────────────────────────────┘
```

### Tax Rules Engine

```typescript
// services/taxEngine.ts
interface TaxBracket {
 min: number; max: number; rate: number; // e.g. { min: 0, max: 11000, rate: 0.10 }
}

interface CountryTaxConfig {
 countryCode: string;
 brackets: TaxBracket[]; // Federal brackets
 standardDeduction: number; // Flat deduction amount
 selfEmploymentTaxRate: number; // ~15.3% in US
 hasStateTax: boolean;
 stateTaxConfig?: {
 region: string;
 brackets: TaxBracket[];
 };
}

const TAX_CONFIGS: Record<string, CountryTaxConfig> = {
 US: {
 countryCode: 'US',
 brackets: [
 { min: 0, max: 11000, rate: 0.10 },
 { min: 11000, max: 44725, rate: 0.12 },
 { min: 44725, max: 95375, rate: 0.22 },
 { min: 95375, max: 182050, rate: 0.24 },
 { min: 182050, max: 231250, rate: 0.32 },
 { min: 231250, max: 578125, rate: 0.35 },
 { min: 578125, max: Infinity, rate: 0.37 },
 ],
 standardDeduction: 14600, // 2024 single filer
 selfEmploymentTaxRate: 0.153,
 hasStateTax: true,
 },
 CA: {
 countryCode: 'CA',
 brackets: [
 { min: 0, max: 50197, rate: 0.15 },
 { min: 50197, max: 100392, rate: 0.205 },
 { min: 100392, max: 155625, rate: 0.26 },
 { min: 155625, max: 221708, rate: 0.29 },
 { min: 221708, max: Infinity, rate: 0.33 },
 ],
 standardDeduction: 15000,
 selfEmploymentTaxRate: 0.0, // CPP handled differently
 hasStateTax: false,
 },
 UK: {
 countryCode: 'GB',
 brackets: [
 { min: 0, max: 12570, rate: 0.0 }, // Personal allowance
 { min: 12570, max: 50270, rate: 0.20 },
 { min: 50270, max: 125140, rate: 0.40 },
 { min: 125140, max: Infinity, rate: 0.45 },
 ],
 standardDeduction: 0,
 selfEmploymentTaxRate: 0.0,
 hasStateTax: false,
 },
 // Add more countries as needed...
};

export class TaxEngine {
 async generate(userId: string, quarter: number, year: number, countryCode: string, region?: string) {
 const config = TAX_CONFIGS[countryCode];
 if (!config) throw new ValidationError(`Unsupported country: ${countryCode}`);

 // Fetch data
 const quarterMonths = this.getQuarterMonths(quarter);
 const totalIncome = await this.getQuarterIncome(userId, year, quarterMonths);
 const totalExpenses = await this.getQuarterExpenses(userId, year, quarterMonths);
 const totalDeductions = await this.getDeductions(userId, year, quarterMonths, config.standardDeduction);

 const taxableIncome = Math.max(0, totalIncome - totalDeductions);

 // Federal tax
 const federalTax = this.calculateBrackets(taxableIncome, config.brackets);

 // Self-employment tax (US only, simplified)
 const seTax = config.selfEmploymentTaxRate > 0
 ? taxableIncome * config.selfEmploymentTaxRate * 0.5 // deductible half
 : 0;

 // State tax
 let stateTax = 0;
 let stateBreakdown = null;
 if (config.hasStateTax && region) {
 const stateConfig = TAX_CONFIGS[`${countryCode}_${region}`];
 if (stateConfig) {
 stateTax = this.calculateBrackets(taxableIncome, stateConfig.brackets);
 stateBreakdown = stateConfig;
 }
 }

 const totalEstimatedTax = federalTax + seTax + stateTax;
 const effectiveRate = totalIncome > 0 ? totalEstimatedTax / totalIncome : 0;

 const estimate = {
 userId,
 quarter,
 year,
 totalIncome,
 totalExpenses,
 totalDeductions,
 estimatedTax: Math.round(totalEstimatedTax * 100) / 100,
 effectiveRate: Math.round(effectiveRate * 10000) / 10000,
 countryCode,
 region: region ?? null,
 calculationBreakdown: {
 federal: { brackets: config.brackets, tax: Math.round(federalTax * 100) / 100 },
 selfEmployment: { rate: config.selfEmploymentTaxRate, tax: Math.round(seTax * 100) / 100 },
 state: stateBreakdown ? { brackets: stateBreakdown.brackets, tax: Math.round(stateTax * 100) / 100 } : null,
 taxableIncome: Math.round(taxableIncome * 100) / 100,
 },
 };

 // Upsert into DB
 const [saved] = await db.insert(taxEstimates).values(estimate).onConflictDoUpdate({
 target: [taxEstimates.userId, taxEstimates.quarter, taxEstimates.year],
 set: estimate,
 }).returning();

 // Queue tax suggestion insight
 InsightService.queueInsight(userId, {
 type: 'tax_suggestion',
 title: `Q${quarter} ${year} Tax Estimate: $${totalEstimatedTax.toFixed(2)}`,
 description: `Based on $${totalIncome.toFixed(2)} income and $${totalDeductions.toFixed(2)} deductions, your estimated tax is $${totalEstimatedTax.toFixed(2)}.`,
 data: estimate,
 severity: 'info',
 });

 return saved;
 }

 private getQuarterMonths(q: number): number[] {
 return [(q - 1) * 3 + 1, (q - 1) * 3 + 2, (q - 1) * 3 + 3];
 }

 private calculateBrackets(income: number, brackets: TaxBracket[]): number {
 let tax = 0;
 for (const b of brackets) {
 if (income <= b.min) break;
 const taxableAtThisBracket = Math.min(income, b.max) - b.min;
 tax += taxableAtThisBracket * b.rate;
 }
 return tax;
 }
}
```

---

## Currency Conversion Service

### Strategy

1. **Check cache first** — query `currency_rates` table. If `fetched_at` < 1 hour ago, use it.
2. **Fetch from API** — call exchangerate.host (free, no key required) or openexchangerates.org (paid, reliable).
3. **Store in cache** — upsert into `currency_rates`, set TTL in Redis to 1 hour.
4. **Convert on the fly** — when displaying amounts in a foreign currency, fetch the rate and apply it.

```typescript
// services/currencyService.ts
import { db } from '../lib/db';
import { currencyRates } from '../lib/schema';

const CACHE_TTL_SECONDS = 60 * 60; // 1 hour

export class CurrencyService {
 async convert(amount: number, from: string, to: string): Promise<number> {
 if (from === to) return amount;

 const rate = await this.getRate(from, to);
 return Math.round(amount * rate * 100) / 100;
 }

 async getRate(from: string, to: string): Promise<number> {
 const cached = await this.getCachedRate(from, to);
 if (cached) return cached;

 // Fetch from API
 const rate = await this.fetchFromProvider(from, to);

 // Cache in PostgreSQL and Redis
 await db.insert(currencyRates).values({
 baseCurrency: from,
 targetCurrency: to,
 rate,
 }).onConflictDoUpdate({
 target: [currencyRates.baseCurrency, currencyRates.targetCurrency],
 set: { rate, fetchedAt: new Date() },
 });

 return rate;
 }

 private async getCachedRate(from: string, to: string): Promise<number | null> {
 const row = await db.select().from(currencyRates)
 .where(and(
 eq(currencyRates.baseCurrency, from),
 eq(currencyRates.targetCurrency, to),
 gte(currencyRates.fetchedAt, new Date(Date.now() - CACHE_TTL_SECONDS * 1000))
 )).get();

 return row ? row.rate : null;
 }

 private async fetchFromProvider(from: string, to: string): Promise<number> {
 // exchangerate.host — free, no auth for basic usage
 const url = `https://api.exchangerate.host/convert?from=${from}&to=${to}`;
 const res = await fetch(url, { headers: { Accept: 'application/json' } });
 if (!res.ok) throw new Error(`Exchange rate API failed: ${res.status}`);
 const data = await res.json();
 return data.result ?? data.info.rate;
 }
}
```

---

## Invoice PDF Generation

### Approach

Use `@react-pdf/renderer` to define invoice templates in React, render them
server-side, upload to cloud storage (Cloudflare R2 or S3), and return a signed URL.

```typescript
// services/pdfService.ts
import ReactPDF from '@react-pdf/renderer';
import { InvoiceDocument } from '../templates/invoiceTemplate';

export class PdfService {
 async generateInvoicePdf(invoice: Invoice): Promise<string> {
 const doc = <InvoiceDocument invoice={invoice} />;
 const blob = await ReactPDF.pdf(doc).toBlob();

 // Upload to R2 / S3
 const key = `invoices/${invoice.userId}/${invoice.invoiceNumber}.pdf`;
 const url = await uploadToStorage(blob, key);

 // Save URL to invoice record
 await db.update(invoices).set({ pdfUrl: url }).where(eq(invoices.id, invoice.id));

 return url;
 }
}
```

### Invoice Template (React PDF)

```tsx
// templates/invoiceTemplate.tsx
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';

const styles = StyleSheet.create({
 page: { padding: 40, fontFamily: 'Helvetica' },
 header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
 title: { fontSize: 24, fontWeight: 'bold' },
 table: { width: '100%', marginTop: 20 },
 tableRow: { flexDirection: 'row', borderBottom: '1px solid #ddd' },
 tableHeader: { backgroundColor: '#f0f0f0' },
 tableCell: { flex: 1, padding: 8, fontSize: 10 },
 // ...
});

export function InvoiceDocument({ invoice }: { invoice: Invoice }) {
 return (
 <Document>
 <Page size="A4" style={styles.page}>
 <View style={styles.header}>
 <Text style={styles.title}>INVOICE {invoice.invoiceNumber}</Text>
 <Text>{invoice.clientName}</Text>
 </View>
 {/* Client info, line items, totals, notes */}
 </Page>
 </Document>
 );
}
```

---

## Webhook Handlers (Stripe, PayPal)

### Stripe Webhook Handler

```typescript
// services/webhookService.ts
import Stripe from 'stripe';
import { db } from '../lib/db';
import { webhookEvents, subscriptions, invoices } from '../lib/schema';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
 apiVersion: '2024-06-20',
});

export class WebhookService {
 async handleStripe(signature: string, rawBody: Buffer) {
 // 1. Verify signature
 const event = stripe.webhooks.constructEvent(
 rawBody,
 signature,
 process.env.STRIPE_WEBHOOK_SECRET!
 );

 // 2. Log event (idempotency)
 await db.insert(webhookEvents).values({
 provider: 'stripe',
 eventType: event.type,
 eventId: event.id,
 payload: event.data.object as unknown as Record<string, unknown>,
 status: 'received',
 }).onConflictDoNothing({ target: [webhookEvents.provider, webhookEvents.eventId] });

 // 3. Route
 switch (event.type) {
 case 'invoice.paid':
 await this.onInvoicePaid(event.data.object as Stripe.Invoice);
 break;
 case 'customer.subscription.updated':
 await this.onSubscriptionUpdated(event.data.object as Stripe.Subscription);
 break;
 case 'customer.subscription.deleted':
 await this.onSubscriptionDeleted(event.data.object as Stripe.Subscription);
 break;
 default:
 await db.update(webhookEvents)
 .set({ status: 'ignored' })
 .where(and(
 eq(webhookEvents.provider, 'stripe'),
 eq(webhookEvents.eventId, event.id)
 ));
 }
 }

 private async onInvoicePaid(invoice: Stripe.Invoice) {
 const sub = invoice.subscription as string | undefined;
 if (!sub) return;

 // Update subscription
 await db.update(subscriptions)
 .set({
 status: 'active',
 currentPeriodStart: new Date(invoice.period_start * 1000),
 currentPeriodEnd: new Date(invoice.period_end * 1000),
 updatedAt: new Date(),
 })
 .where(eq(subscriptions.stripeSubscriptionId, sub));

 await db.update(webhookEvents)
 .set({ status: 'processed', processedAt: new Date() })
 .where(eq(webhookEvents.eventId, invoice.id));
 }

 private async onSubscriptionUpdated(stripeSub: Stripe.Subscription) { /* ... */ }
 private async onSubscriptionDeleted(stripeSub: Stripe.Subscription) { /* ... */ }
}
```

### Route Registration

```typescript
// routes/webhooks.ts
import { Hono } from 'hono';
import { WebhookService } from '../services/webhookService';

const app = new Hono();

app.post('/stripe', async (c) => {
 const sig = c.req.header('stripe-signature')!;
 const body = await c.req.arrayBuffer();
 const service = new WebhookService();
 try {
 await service.handleStripe(sig, Buffer.from(body));
 return c.json({ received: true });
 } catch (err) {
 console.error('Stripe webhook error:', err);
 return c.json({ error: 'Webhook verification failed' }, 401);
 }
});

export default app;
```

---

## Caching Strategy

### Multi-Layer Cache

```
Client Request
 │
 ▼
 ┌──────────────────────┐
 │ CDN (Vercel Edge) │ Static assets: pdfs, receipts
 │ TTL: 7 days │
 └──────────┬───────────┘
 │
 ▼
 ┌──────────────────────┐
 │ Redis (Upstash) │ Session data, rate limits, currency rates
 │ TTL: 1h - 24h │ Key patterns:
 │ │ "rate:USD:EUR" → "0.92"
 │ │ "session:{jti}" → { userId }
 │ │ "rl:{userId}:{endpoint}" → { count, reset }
 └──────────┬───────────┘
 │
 ▼
 ┌──────────────────────┐
 │ PostgreSQL Cache │ currency_rates table (1h TTL)
 │ (materialized view) │ dashboard_summary (15 min refresh)
 │ │ Hot queries: user profile, subscription plan
 └──────────┬───────────┘
 │
 ▼
 ┌──────────────────────┐
 │ PostgreSQL (source) │ All transactional data
 └──────────────────────┘
```

### What Gets Cached

| Data | Cache Layer | TTL | Invalidation |
|---|---|---|---|
| Currency rates | Redis + DB | 1 hour | On manual refresh or cron |
| User session | Redis | 1 hour (JWT TTL) | On logout |
| Rate limit counters | Redis | 60 seconds | Automatic TTL |
| Dashboard summary | Materialized view | 15 minutes | pg_cron refresh |
| Tax estimates | PostgreSQL | Persistent | On expense/income change |
| Insights | PostgreSQL | 90 days | Purge cron |
| PDFs | CDN (R2/S3) | 7 days | On invoice update |
| Subscription plan | Redis | 1 hour | On webhook event |
| Category list | PostgreSQL | Persistent | On user create/delete |

### Redis Usage

```typescript
// lib/redis.ts
import { Redis } from '@upstash/redis';

export const redis = new Redis({
 url: process.env.UPSTASH_REDIS_REST_URL!,
 token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Rate limiter
export async function checkRateLimit(userId: string, endpoint: string): Promise<boolean> {
 const key = `rl:${userId}:${endpoint}`;
 const ttl = 60; // seconds
 const limit = 30; // requests per window

 const count = await redis.incr(key);
 if (count === 1) await redis.expire(key, ttl);
 return count <= limit;
}

// Session cache
export async function cacheSession(jti: string, userId: string) {
 await redis.set(`session:${jti}`, userId, { ex: 3600 });
}

export async function getCachedSession(jti: string): Promise<string | null> {
 return await redis.get(`session:${jti}`);
}
```

---

## Scheduled Jobs (pg_cron)

| Job | Schedule | Action |
|---|---|---|
| `insight-generation` | `0 3 * * *` (3 AM UTC daily) | Generate insights for all users not processed in last 24h |
| `tax-quarterly` | `0 4 1 1,4,7,10 *` (First of quarter, 4 AM) | Auto-generate tax estimates for previous quarter |
| `currency-refresh` | `0 */6 * * *` (Every 6 hours) | Refresh all currency rates from API |
| `dashboard-refresh` | `*/15 * * * *` | Refresh materialized `dashboard_summary` |
| `purge-insights` | `0 3 * * 0` (Weekly Sunday 3 AM) | Delete insights older than 90 days |
| `sync-invoices` | `0 5 * * 1-5` (Weekdays 5 AM) | Mark overdue invoices, trigger reminders |
| `subscription-sync` | `0 6 * * *` | Sync subscription status from Stripe |

**pg_cron setup (run once as superuser):**

```sql
SELECT cron.schedule('insight-generation', '0 3 * * *', $$
 SELECT net.http_post(
 url := 'https://api.freelanceflow.app/v1/jobs/insights',
 headers := '{"Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}'
 );
$$);

SELECT cron.schedule('dashboard-refresh', '*/15 * * * *', $$
 REFRESH MATERIALIZED VIEW CONCURRENTLY public.dashboard_summary;
$$);
```

---

## Deployment

### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/freelanceflow
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Auth
SUPABASE_JWT_SECRET=eyJ...

# Redis
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...

# External APIs
ANTHROPIC_API_KEY=sk-ant-...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
RESEND_API_KEY=re_...
EXCHANGERATE_API_KEY=...

# Storage
R2_ACCOUNT_ID=...
R2_ACCESS_KEY=...
R2_SECRET_KEY=...
R2_BUCKET=freelanceflow-assets

# App
NODE_ENV=production
PORT=3001
```

### Deployment Steps

```bash
# 1. Push schema to Supabase
npx drizzle-kit push

# 2. Run seed data
npx tsx scripts/seed.ts

# 3. Deploy to Vercel
vercel --prod

# 4. Set Stripe webhook URL
stripe listen --forward-to https://api.freelanceflow.app/v1/webhooks/stripe

# 5. Configure pg_cron jobs
# (run SQL in Supabase dashboard)
```

---

## Monitoring & Observability

| Concern | Tool | Detail |
|---|---|---|
| Errors | Sentry | `Sentry.init({ dsn, tracesSampleRate: 0.1 })` |
| Performance | Vercel Analytics | Built-in for Edge Functions |
| Logs | Pino + Vercel Logs | Structured JSON, `logger.info({ userId, action })` |
| Uptime | UptimeRobot | Ping `/health` endpoint every 60s |
| DB | Supabase Dashboard | Query performance, RLS policy violations |

### Health Check Endpoint

```typescript
// routes/health.ts
app.get('/health', async (c) => {
 const dbOk = await db.authenticate().then(() => true).catch(() => false);
 const redisOk = await redis.ping().then(() => true).catch(() => false);
 return c.json({
 status: dbOk && redisOk ? 'healthy' : 'degraded',
 db: dbOk ? 'up' : 'down',
 redis: redisOk ? 'up' : 'down',
 timestamp: new Date().toISOString(),
 });
});
```

---

## Security Checklist

- [ ] All endpoints protected by `authGuard` middleware
- [ ] RLS enabled on all business tables
- [ ] Service-role key never exposed to client
- [ ] Stripe/PayPal webhooks verified with signature
- [ ] Rate limiting on all public and auth endpoints
- [ ] CORS restricted to production domain
- [ ] PII fields (receipts, addresses) stored in encrypted storage
- [ ] Audit log for sensitive operations (invoice sends, tax overrides)
- [ ] Dependency scanning via `npm audit` in CI
- [ ] Secrets in Vercel environment variables (never in repo)
