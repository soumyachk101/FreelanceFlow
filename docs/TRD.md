# FreelanceFlow — Technical Requirements Document

**Version:** 1.0 
**Last Updated:** 2026-09-06 
**Authors:** FreelanceFlow Engineering Team 
**Status:** Draft — Awaiting Stakeholder Review

---

## Table of Contents

1. [Technical Overview & Architecture](#1-technical-overview--architecture)
2. [Technology Stack](#2-technology-stack)
3. [System Architecture Diagram](#3-system-architecture-diagram)
4. [API Design Principles](#4-api-design-principles)
5. [Scalability Requirements](#5-scalability-requirements)
6. [Security Requirements](#6-security-requirements)
7. [Performance Requirements](#7-performance-requirements)
8. [Third-Party Integrations](#8-third-party-integrations)
9. [Browser Compatibility](#9-browser-compatibility)
10. [Mobile Responsiveness](#10-mobile-responsiveness)
11. [Disaster Recovery](#11-disaster-recovery)
12. [Monitoring & Logging](#12-monitoring--logging)
13. [Implementation Phases](#13-implementation-phases)
14. [Success Criteria & KPIs](#14-success-criteria--kpis)

---

## 1. Technical Overview & Architecture

### 1.1 Product Vision

FreelanceFlow is a Personal Finance Dashboard purpose-built for freelancers and independent contractors. It consolidates multi-platform income tracking, automated expense categorization, tax estimation, invoicing, and AI-driven financial insights into a single, elegant interface. The product solves the fragmented financial visibility problem freelancers face when managing income across Upwork, Fiverr, direct clients, and multiple payment processors.

### 1.2 Core Capabilities

| Capability | Description |
|---|---|
| **Multi-Source Income Aggregation** | Connect bank accounts, payment processors (Stripe, PayPal, Razorpay), and manually log freelance income. Normalize all streams into a unified ledger. |
| **Expense Tracking & Categorization** | Manual and AI-assisted expense entry. OpenAI GPT-4o categorizes transactions by business type (software, hardware, travel, meals, etc.). |
| **Invoice Management** | Create, send, and track invoices. Support for recurring billing, payment reminders, and multi-currency invoicing. |
| **Tax Estimation & Reports** | Automated quarterly tax estimates, deductible expense identification, and exportable financial reports (P&L, cash flow, balance sheet). |
| **AI Financial Insights** | GPT-4o generates actionable insights: spending anomalies, savings recommendations, cash-flow forecasts, and tax-saving opportunities. |
| **Multi-Currency Support** | Real-time exchange rates via ExchangeRate-API. Track income and expenses in any currency with automatic conversion. |
| **Dashboard & Visualizations** | Interactive charts (income trends, expense breakdown, net worth over time) using Recharts. |

### 1.3 Architecture Pattern

FreelanceFlow follows a **monolithic Next.js full-stack architecture** with clearly separated concerns:

- **Presentation Layer:** Next.js 14 (App Router) with React Server Components (RSC) for fast initial renders and Client Components for interactivity.
- **API Layer:** Next.js Route Handlers (`app/api/`) alongside optional lightweight Node.js microservices for AI-heavy or long-running tasks.
- **Data Layer:** PostgreSQL on Supabase as the primary database, accessed via Prisma ORM.
- **Auth Layer:** Clerk handles user authentication (social + email); Supabase Auth as an alternative/fallback.
- **Storage Layer:** Supabase Storage for invoice PDFs, receipt images, and export files.
- **AI Layer:** OpenAI GPT-4o API for categorization and insights. Responses cached in PostgreSQL to reduce cost and latency.
- **Payments Layer:** Stripe (primary), PayPal, and Razorpay for subscription billing and payment processing integrations.

### 1.4 Deployment Topology

```
User ──► CDN (Vercel Edge Network)
 │
 ▼
 Vercel Platform
 ├── Next.js App (SSR + RSC)
 ├── API Route Handlers
 └── Edge Functions
 │
 ├──► PostgreSQL (Supabase)
 ├──► Supabase Storage
 ├──► OpenAI API
 ├──► Stripe / PayPal / Razorpay APIs
 └──► ExchangeRate-API
```

---

## 2. Technology Stack

### 2.1 Frontend

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Framework** | Next.js | 14.x (App Router) | SSR, RSC, file-based routing, API routes |
| **UI Library** | React | 18.x | Component-based UI |
| **Styling** | Tailwind CSS | 3.4.x | Utility-first CSS |
| **Component Library** | shadcn/ui | latest | Accessible, composable UI primitives built on Radix UI |
| **Charts** | Recharts | 2.12.x | Financial visualizations (bar, line, pie, area) |
| **Forms** | React Hook Form + Zod | 9.x / 3.x | Form state management and schema validation |
| **State** | Zustand | 4.x | Lightweight client-side state |
| **Date Handling** | date-fns | 3.x | Date manipulation |
| **PDF Generation** | @react-pdf/renderer | 3.x | Invoice and report PDFs |
| **File Upload** | react-dropzone | 14.x | Receipt uploads |
| **Notifications** | Sonner | 1.x | Toast notifications |

### 2.2 Backend

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Runtime** | Node.js | 20.x LTS | Server-side execution |
| **Framework** | Next.js API Routes | 14.x | RESTful + tRPC-style route handlers |
| **ORM** | Prisma | 5.x | Database access, migrations, type-safe queries |
| **Validation** | Zod | 3.x | Runtime schema validation |
| **Queue / Jobs** | BullMQ (optional) | 5.x | Background jobs: AI categorization, report generation |
| **Webhooks** | svix (optional) | 1.x | Webhook verification for Stripe/PayPal |

### 2.3 Database

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Database** | PostgreSQL | 15.x (Supabase) | Primary relational database |
| **ORM** | Prisma | 5.x | Type-safe database client |
| **Migrations** | Prisma Migrate | — | Schema version control |
| **Connection Pooling** | Supabase PgBouncer | — | Connection management at scale |

### 2.4 Authentication

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Primary Auth** | Clerk | latest | Social login (Google, GitHub, Apple), email/password, MFA |
| **Fallback Auth** | Supabase Auth | latest | Magic links, email OTP |
| **Session Management** | Clerk | — | JWTs, session tokens, organization support |

### 2.5 AI & Intelligence

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **LLM** | OpenAI GPT-4o | — | Transaction categorization, financial insights, natural language queries |
| **Caching** | PostgreSQL + Redis (optional) | — | Cache AI responses to reduce cost and latency |
| **Prompt Engineering** | Structured prompts with Zod-validated outputs | — | Ensure consistent, parseable AI responses |

### 2.6 File Storage

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Storage** | Supabase Storage | — | Invoice PDFs, receipt images, exported reports |
| **Image Processing** | Sharp | 0.33.x | Image resizing/optimization for receipts |

### 2.7 Payments

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Primary** | Stripe | latest | Subscription billing, invoicing payments, Connect for marketplace |
| **Alternative 1** | PayPal | latest | PayPal checkout integration |
| **Alternative 2** | Razorpay | latest | India-market payment processing |
| **Webhooks** | svix | latest | Secure webhook verification |

### 2.8 External APIs

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Currency Conversion** | ExchangeRate-API | latest | Real-time exchange rates for multi-currency support |
| **Maps (optional)** | Google Maps API | — | Business expense location tagging |

### 2.9 Infrastructure & Deployment

| Component | Technology | Version | Purpose |
|---|---|---|---|
| **Hosting** | Vercel | — | Next.js hosting, edge functions, CI/CD |
| **Database** | Supabase | — | PostgreSQL hosting, Auth, Storage |
| **DNS** | Vercel DNS / Cloudflare | — | Domain management, DDoS protection |
| **CI/CD** | Vercel Git Integration + GitHub Actions | — | Preview deployments, production pipelines |
| **Error Tracking** | Sentry | latest | Error monitoring and performance tracing |
| **Analytics** | Vercel Analytics + PostHog | latest | Product analytics, session replay |

---

## 3. System Architecture Diagram

```mermaid
graph TB
 subgraph "Client Tier"
 A[User Browser]
 M[Mobile Browser]
 end

 subgraph "Edge / CDN"
 CDN[Vercel Edge Network<br/>CDN + DDoS Protection]
 end

 subgraph "Application Tier"
 APP[Next.js 14 App<br/>SSR + RSC]
 API[Next.js API Routes<br/>REST Endpoints]
 EDGE[Edge Functions<br/>Middleware / Auth]
 end

 subgraph "Data Tier"
 DB[(PostgreSQL<br/>Supabase)]
 CACHE[(Redis Cache<br/>Optional)]
 STORE[Supabase Storage<br/>Files & Receipts]
 end

 subgraph "AI / Intelligence Tier"
 AI[OpenAI GPT-4o<br/>Categorization & Insights]
 PROMPT[Prompt Cache<br/>PostgreSQL]
 end

 subgraph "Payments Tier"
 STRIPE[Stripe API]
 PAYPAL[PayPal API]
 RAZORPAY[Razorpay API]
 end

 subgraph "External APIs"
 CURRENCY[ExchangeRate-API]
 SENTRY[Sentry<br/>Error Tracking]
 ANALYTICS[PostHog<br/>Analytics]
 end

 A --> CDN
 M --> CDN
 CDN --> EDGE
 EDGE --> APP
 APP --> API
 API --> DB
 API --> CACHE
 API --> STORE
 API --> AI
 AI --> PROMPT
 API --> STRIPE
 API --> PAYPAL
 API --> RAZORPAY
 API --> CURRENCY
 APP --> SENTRY
 APP --> ANALYTICS
```

### 3.1 Data Flow: Transaction Categorization

```
User adds transaction
 │
 ▼
API Route: /api/transactions
 │
 ├──► Validate input (Zod)
 ├──► Store in PostgreSQL (status: "pending")
 ├──► Enqueue job in BullMQ
 │ │
 │ ▼
 │ Worker Process
 │ ├──► Check cache for similar description
 │ ├──► If miss: Call OpenAI GPT-4o with transaction details
 │ ├──► Parse structured category response (Zod)
 │ ├──► Store category in PostgreSQL
 │ └──► Update transaction (status: "categorized")
 │
 └──► Return transaction to client (with pending status)
```

### 3.2 Data Flow: AI Insights Generation

```
Scheduled Job (daily / on-demand)
 │
 ▼
Aggregate user financial data from PostgreSQL
 │
 ▼
Construct prompt with:
 - Income trends (last 30/90 days)
 - Expense breakdown by category
 - Tax estimates
 - Outstanding invoices
 │
 ▼
OpenAI GPT-4o → Structured insights (Zod-validated)
 │
 ▼
Store insights in PostgreSQL (with timestamp)
 │
 ▼
Client fetches insights via /api/insights
```

---

## 4. API Design Principles

### 4.1 RESTful Design

All API routes follow REST conventions under `/api/v1/`:

```
POST /api/v1/auth/register Create user account
POST /api/v1/auth/login Authenticate
POST /api/v1/auth/logout Invalidate session
GET /api/v1/auth/me Current user profile

GET /api/v1/transactions List transactions (paginated)
POST /api/v1/transactions Create transaction
GET /api/v1/transactions/:id Get transaction detail
PUT /api/v1/transactions/:id Update transaction
DELETE /api/v1/transactions/:id Delete transaction
POST /api/v1/transactions/categorize AI categorize batch

GET /api/v1/income/sources List income sources
POST /api/v1/income/sources Create income source
GET /api/v1/income/summary Income summary (date range)

GET /api/v1/expenses List expenses
POST /api/v1/expenses Create expense
GET /api/v1/expenses/categories List categories

GET /api/v1/invoices List invoices
POST /api/v1/invoices Create invoice
GET /api/v1/invoices/:id Get invoice
PUT /api/v1/invoices/:id Update invoice
POST /api/v1/invoices/:id/send Send invoice

GET /api/v1/taxes/estimate Tax estimate
GET /api/v1/taxes/deductions Deductible expenses
POST /api/v1/taxes/calculate Recalculate taxes

GET /api/v1/insights AI-generated insights
POST /api/v1/insights/refresh Regenerate insights

GET /api/v1/reports/pnl Profit & Loss report
GET /api/v1/reports/cashflow Cash flow report
POST /api/v1/reports/export Export report (CSV/PDF)

GET /api/v1/settings/profile User profile settings
PUT /api/v1/settings/profile Update profile
GET /api/v1/settings/currencies Supported currencies
PUT /api/v1/settings/currencies Set default currency
```

### 4.2 API Conventions

| Principle | Rule |
|---|---|
| **Versioning** | All routes prefixed with `/api/v1/` for backward compatibility |
| **Authentication** | Clerk session token in `Authorization: Bearer <token>` header |
| **Request Format** | JSON body with `Content-Type: application/json` |
| **Response Format** | Consistent envelope: `{ success, data, error, meta }` |
| **Pagination** | Cursor-based: `?cursor=<id>&limit=20` |
| **Filtering** | Query params: `?startDate=2025-01-01&endDate=2025-03-31&category=software` |
| **Error Codes** | 400 (validation), 401 (unauthorized), 403 (forbidden), 404 (not found), 429 (rate limit), 500 (server error) |
| **Rate Limiting** | 100 requests/minute per user; 10 requests/minute per IP (unauthenticated) |
| **Idempotency** | POST mutations accept `Idempotency-Key` header; duplicate keys return cached response |
| **Webhooks** | Stripe/PayPal/Razorpay webhooks at `/api/v1/webhooks/<provider>` with signature verification |

### 4.3 Response Envelope Example

```json
// Success
{
 "success": true,
 "data": { "id": "txn_123", "amount": 1500.00, ... },
 "error": null,
 "meta": { "page": 1, "total": 42 }
}

// Error
{
 "success": false,
 "data": null,
 "error": {
 "code": "VALIDATION_ERROR",
 "message": "Amount must be a positive number",
 "details": { "field": "amount" }
 },
 "meta": null
}
```

### 4.4 OpenAPI Specification

All endpoints documented via OpenAPI 3.1 spec generated from Zod schemas. Spec served at `/api/v1/openapi.json` and rendered via Scalar/Swagger UI at `/api-docs`.

---

## 5. Scalability Requirements

### 5.1 Target Metrics

| Metric | Target | Notes |
|---|---|---|
| **Registered Users** | 100,000+ | Within 12 months of launch |
| **Concurrent Users** | 5,000+ | Peak business hours (Mon–Fri, 9 AM–6 PM EST) |
| **Transactions per User** | 5,000+ | Annual transaction volume per active user |
| **Total Transactions** | 500M+ | Aggregate across all users |
| **API Requests/day** | 10M+ | At scale |
| **P95 Latency** | < 300ms | API route response time |
| **P95 Page Load** | < 2.5s | First Contentful Paint on 3G |

### 5.2 Database Scaling Strategy

| Layer | Strategy |
|---|---|
| **Connection Pooling** | Supabase PgBouncer (transaction mode); max 200 pooled connections |
| **Read Replicas** | Supabase read replicas for read-heavy endpoints (reports, insights) |
| **Partitioning** | Partition `transactions` table by `user_id` hash → 16 partitions |
| **Indexing** | Composite indexes on `(user_id, date)`, `(user_id, category)`; GIN index on `description` for search |
| **Archiving** | Move transactions older than 2 years to cold storage (Supabase Storage as JSON); keep summary aggregates in hot DB |
| **Vacuum & Maintenance** | Automated `VACUUM ANALYZE` via Supabase; monitor bloat |

### 5.3 Application Scaling

| Layer | Strategy |
|---|---|
| **Next.js** | Vercel auto-scales serverless functions; deployment on Pro plan with function concurrency tuning |
| **Edge Functions** | Middleware and auth checks run on Vercel Edge Network globally |
| **API Route Optimization** | Lazy-load heavy imports; use dynamic imports for chart libraries; cache responses with `Next-Cache` headers |
| **Background Jobs** | BullMQ workers deployed as separate Vercel serverless functions or a small Node.js service on Railway/Render |
| **Static Assets** | Images, fonts, and static JS served from Vercel CDN with long cache TTLs |

### 5.4 AI Cost Management at Scale

| Strategy | Implementation |
|---|---|
| **Response Caching** | Cache GPT-4o responses in PostgreSQL keyed by transaction description hash + category hint. Cache hits avoid API calls. |
| **Batch Processing** | Queue categorization jobs; process in batches of 50 to reduce per-request overhead |
| **Fallback Model** | Use GPT-4o-mini for simple categorizations; reserve full GPT-4o for ambiguous cases |
| **Prompt Optimization** | Minimize token count in prompts; use few-shot examples instead of long instructions |
| **Usage Monitoring** | Track token usage per user/month; set alerts at 80% of budget threshold |

### 5.5 Storage Scaling

| Asset Type | Strategy |
|---|---|
| **Receipt Images** | Resize to 800px max dimension via Sharp; store as WebP in Supabase Storage. Target: < 100KB per image |
| **Invoice PDFs** | Generate on-demand via @react-pdf/renderer; cache generated PDFs in Supabase Storage with CDN URLs |
| **Exported Reports** | CSV exports generated server-side; PDF reports cached for 24h |
| **Storage Limits** | 5GB free tier per user; soft limit at 4GB with upgrade prompt; hard limit at 10GB |

---

## 6. Security Requirements

### 6.1 Authentication & Authorization

| Requirement | Implementation |
|---|---|
| **Authentication** | Clerk (primary) with email/password, Google OAuth, GitHub OAuth, Apple OAuth, MFA |
| **Session Management** | HttpOnly, Secure, SameSite cookies; session rotation on login; 7-day expiry with refresh |
| **Authorization** | Row-Level Security (RLS) on Supabase; every query scoped to `auth.uid()` |
| **API Key Rotation** | Clerk rotation support; Stripe restricted keys per environment |
| **Password Policy** | Enforced by Clerk: min 8 chars, complexity requirements |

### 6.2 Data Protection

| Requirement | Implementation |
|---|---|
| **Encryption at Rest** | Supabase provides AES-256 encryption for PostgreSQL; Supabase Storage encrypted |
| **Encryption in Transit** | TLS 1.3 everywhere (Vercel enforces); all API calls over HTTPS |
| **Secrets Management** | Environment variables via Vercel Environment Variables; no secrets in code or repo |
| **PII Handling** | User financial data treated as PII; minimal logging of sensitive fields; GDPR-compliant data export/deletion |
| **Data Retention** | User data retained while account is active; 30-day grace period post-deletion before hard purge |

### 6.3 Input Validation & Injection Prevention

| Requirement | Implementation |
|---|---|
| **Input Validation** | Zod schemas on all API inputs; reject at the edge before database interaction |
| **SQL Injection** | Prisma ORM prevents raw SQL; parameterized queries only |
| **XSS Prevention** | React auto-escapes JSX; no `dangerouslySetInnerHTML` for user content |
| **CSRF Protection** | SameSite cookies; CSRF tokens for non-GET mutations |
| **Path Traversal** | Supabase Storage path validation; no user-controlled file paths |

### 6.4 Rate Limiting & Abuse Prevention

| Requirement | Implementation |
|---|---|
| **API Rate Limiting** | Vercel Edge Middleware: 100 req/min per authenticated user; 10 req/min per IP for unauthenticated endpoints |
| **AI Rate Limiting** | Per-user token limits: 100K tokens/day on free tier; 1M tokens/day on Pro |
| **DDoS Protection** | Vercel DDoS protection + Cloudflare (if using custom domain) |
| **Bot Detection** | Vercel Bot Management; CAPTCHA on signup (Cloudflare Turnstile) |

### 6.5 Third-Party Security

| Requirement | Implementation |
|---|---|
| **Webhook Verification** | Stripe/PayPal/Razorpay webhooks verified with provider-specific signatures (svix) |
| **API Key Scoping** | Minimal-scope API keys for all third-party integrations |
| **CORS** | Strict CORS: allowed origins limited to production domain + Vercel preview domains |
| **Dependency Scanning** | Dependabot / Snyk for vulnerability scanning; CI pipeline blocks merges with critical CVEs |

---

## 7. Performance Requirements

### 7.1 Frontend Performance

| Metric | Target | Measurement |
|---|---|---|
| **First Contentful Paint (FCP)** | < 1.0s | Lighthouse, Web Vitals |
| **Largest Contentful Paint (LCP)** | < 2.5s | Lighthouse, Web Vitals |
| **Cumulative Layout Shift (CLS)** | < 0.1 | Lighthouse, Web Vitals |
| **Time to Interactive (TTI)** | < 3.0s | Lighthouse |
| **Total Bundle Size (JS)** | < 200KB initial | Vercel Analytics, bundle analyzer |
| **Chart Render Time** | < 200ms | Performance marks in Recharts |

### 7.2 Optimization Strategies

| Area | Strategy |
|---|---|
| **Code Splitting** | Dynamic imports for heavy components (charts, PDF viewer, modals) |
| **Image Optimization** | Next.js `<Image>` component with WebP/AVIF; lazy loading below-the-fold |
| **Font Optimization** | `next/font` with `font-display: swap`; subset to required characters |
| **API Caching** | `NextResponse` with `Cache-Control` headers; ISR for semi-static pages (pricing, help) |
| **Database Query Optimization** | Prisma query optimization; select only required fields; connection pooling |
| **Prefetching** | Prefetch dashboard data on hover over nav links; prefetch next page in paginated lists |

### 7.3 Backend Performance

| Metric | Target |
|---|---|
| **P95 API Latency** | < 300ms |
| **P50 API Latency** | < 100ms |
| **Database Query Time** | < 50ms (simple), < 200ms (complex aggregations) |
| **AI Categorization** | < 2s (cached: < 100ms) |
| **Report Generation** | < 5s for 1-year report; < 15s for 5-year report |

### 7.4 Database Performance

| Strategy | Implementation |
|---|---|
| **Query Optimization** | Prisma `include` minimization; avoid N+1 queries with proper joins |
| **Aggregation Queries** | Pre-compute daily/weekly/monthly aggregates in materialized views or summary tables |
| **Index Strategy** | Analyze slow queries monthly; add indexes based on query patterns |
| **Connection Management** | PgBouncer with max 200 connections; monitor connection saturation |

---

## 8. Third-Party Integrations

### 8.1 Payment Processors

| Integration | Purpose | Key Features |
|---|---|---|
| **Stripe** | Subscription billing, one-time payments, invoicing | Stripe Billing (subscriptions), Stripe Connect (multi-user), Payment Intents, Webhooks, Tax calculation (Stripe Tax) |
| **PayPal** | Alternative checkout option | PayPal Checkout, Subscriptions API, Webhooks |
| **Razorpay** | India market payments | Razorpay Subscriptions, Payment Links, UPI support |

### 8.2 Banking & Income Aggregation (Phase 2)

| Integration | Purpose |
|---|---|
| **Plaid / Tink** | Bank account connections, transaction sync |
| **Salt Edge** | Open banking aggregation (EU/UK) |
| **Manual Import** | CSV/OFX/QIF file import for bank statements |

### 8.3 AI & Intelligence

| Integration | Purpose | Configuration |
|---|---|---|
| **OpenAI GPT-4o** | Transaction categorization, financial insights, chat assistant | Model: `gpt-4o`; temperature 0.1–0.3; max tokens 500–1000; structured JSON output via `response_format` |
| **OpenAI Embeddings (optional)** | Semantic search across transaction history | Model: `text-embedding-3-small`; stored in PostgreSQL `pgvector` |

### 8.4 Communication

| Integration | Purpose |
|---|---|
| **Resend** | Transactional emails (invoice delivery, payment reminders, weekly summaries) |
| **Clerk Webhooks** | User lifecycle events (signup, login, deletion) |
| **Stripe/PayPal Webhooks** | Payment events (succeeded, failed, disputed) |

### 8.5 Currency & Finance

| Integration | Purpose |
|---|---|
| **ExchangeRate-API** | Real-time and historical exchange rates (170+ currencies) |
| **Stripe Tax (optional)** | Automated tax calculation on invoices |

### 8.6 Monitoring & Observability

| Integration | Purpose |
|---|---|
| **Sentry** | Error tracking, performance monitoring, release tracking |
| **PostHog** | Product analytics, feature flags, session replay |
| **Vercel Analytics** | Web Vitals, traffic analytics |
| **Datadog (optional, Phase 2)** | Infrastructure monitoring, APM |

---

## 9. Browser Compatibility

### 9.1 Supported Browsers

| Browser | Minimum Version | Support Level |
|---|---|---|
| **Chrome** | 120+ | Fully Supported (Primary) |
| **Firefox** | 115+ | Fully Supported |
| **Safari** | 16.4+ | Fully Supported |
| **Edge** | 120+ | Fully Supported |
| **Samsung Internet** | 20+ | Supported (Best Effort) |
| **Opera** | 100+ | Supported (Best Effort) |

### 9.2 Unsupported Browsers

| Browser | Status |
|---|---|
| **Chrome < 110** | Unsupported — display upgrade notice |
| **Safari < 16.4** | Unsupported — lacks required CSS/JS features |
| **IE 11** | Not supported — no polyfill plan |

### 9.3 Feature Requirements

| Feature | Requirement |
|---|---|
| **ES Modules** | Required — all code uses ESM |
| **CSS Nesting** | Supported natively or via PostCSS plugin |
| **ResizeObserver** | Required for responsive chart containers |
| **IntersectionObserver** | Required for lazy loading and infinite scroll |
| **Fetch API** | Required — no XMLHttpRequest fallback |
| **Web Workers** | Required for off-thread AI prompt construction |
| **WebAssembly** | Not currently required (future: PDF generation in WASM) |

### 9.4 Polyfills & Transpilation

- Target: modern browsers only (no IE11 support)
- Next.js 14 handles Babel transpilation via SWC
- Tailwind CSS PostCSS pipeline handles CSS nesting and vendor prefixes
- No additional polyfill packages required

---

## 10. Mobile Responsiveness

### 10.1 Breakpoints

| Breakpoint | Screen Width | Device Type |
|---|---|---|
| **xs** | < 640px | Small mobile (iPhone SE) |
| **sm** | 640–767px | Large mobile |
| **md** | 768–1023px | Tablet portrait |
| **lg** | 1024–1279px | Tablet landscape / small desktop |
| **xl** | 1280–1535px | Desktop |
| **2xl** | >= 1536px | Large desktop |

### 10.2 Responsive Design Requirements

| Component | Mobile Behavior |
|---|---|
| **Dashboard** | Stacked layout: KPI cards in 1-column grid; charts full-width with touch-friendly legends |
| **Transaction List** | Card-based layout (not table); swipe actions for edit/delete; pull-to-refresh |
| **Invoice Form** | Multi-step wizard with stepper; large touch targets (min 44x44px) |
| **Charts** | Recharts responsive container; simplified tooltips on touch devices; horizontal scroll for legend overflow |
| **Navigation** | Bottom tab bar on mobile; sidebar on desktop; hamburger menu on tablet |
| **Modals** | Full-screen on mobile; centered dialog on desktop |
| **Forms** | Single column on mobile; auto-advance on form completion |
| **Tables** | Convert to card layout below `md` breakpoint |

### 10.3 Mobile-Specific UX

- **Touch Targets:** Minimum 44x44px per WCAG 2.1 AA
- **Safe Areas:** Respect `env(safe-area-inset-*)` for notched devices
- **Keyboard:** Input fields scroll into view when focused; no virtual keyboard overlap
- **Offline Mode:** Service Worker caches dashboard shell; queued transactions sync on reconnect
- **PWA Support:** `manifest.json` with app icons, theme color, `display: standalone`; installable from browser

### 10.4 Responsive Image Strategy

| Element | Mobile | Desktop |
|---|---|---|
| **Logo** | 32px height | 40px height |
| **Chart thumbnails** | 200px width | 400px width |
| **Avatar** | 32px | 40px |
| **Receipt previews** | Full-width, 150px height | 200px height in grid |

---

## 11. Disaster Recovery

### 11.1 Backup Strategy

| Data Type | Backup Method | Frequency | Retention |
|---|---|---|---|
| **PostgreSQL** | Supabase automated daily backups | Daily (automated) | 7 days (Pro: 30 days) |
| **Supabase Storage** | Versioned objects | Automatic (Supabase) | 30 days |
| **Source Code** | GitHub repository | Continuous (every push) | Indefinite |
| **Environment Config** | Vercel environment variables | Manual exports | Indefinite (encrypted) |
| **AI Prompt Config** | Stored in repository | Version controlled | Indefinite |

### 11.2 Recovery Objectives

| Scenario | RTO (Recovery Time Objective) | RPO (Recovery Point Objective) |
|---|---|---|
| **Database failure** | < 1 hour (Supabase failover) | < 24 hours (daily backup) |
| **Application failure** | < 30 minutes (Vercel redeploy) | 0 (Git-backed, instant redeploy) |
| **Third-party API outage** | Graceful degradation | N/A (services self-heal) |
| **Full platform outage** | < 4 hours | < 24 hours |
| **Data corruption** | < 4 hours | < 24 hours (manual point-in-time restore) |

### 11.3 Disaster Recovery Procedures

| Scenario | Recovery Steps |
|---|---|
| **Database lost/corrupted** | 1. Supabase → Project Settings → Backup → Restore point 2. Verify data integrity 3. Update Prisma connection string if needed 4. Run `npx prisma migrate deploy` 5. Verify application health |
| **Vercel deployment broken** | 1. Roll back to previous production deployment via Vercel dashboard 2. Identify breaking commit 3. Fix and re-deploy |
| **Supabase project deleted** | 1. Create new Supabase project 2. Run migrations from Prisma 3. Restore Storage from backup 4. Update Vercel env vars 5. Verify |
| **Third-party API key compromised** | 1. Revoke key immediately 2. Generate new key 3. Update Vercel environment variables 4. Redeploy 5. Audit logs for misuse |

### 11.4 Monitoring for DR

- Uptime monitoring via Vercel + Pingdom / UptimeRobot
- Database health checks via Supabase dashboard alerts
- Error rate alerts via Sentry (threshold: > 5% error rate for 5 minutes)

---

## 12. Monitoring & Logging

### 12.1 Logging Architecture

```
Application (Next.js)
 │
 ├──► Structured Logs (JSON) ──► Vercel Logs / Log Drain
 │ └── Fields: timestamp, level, userId (redacted), action, duration, error
 │
 ├──► Errors ──► Sentry
 │ └── With breadcrumbs, user context, release tracking
 │
 ├──► API Metrics ──► Vercel Analytics
 │ └── Response times, status codes, edge locations
 │
 └──► Business Events ──► PostHog
 └── Feature usage, conversion funnels, user journeys
```

### 12.2 Log Levels

| Level | Usage | Examples |
|---|---|---|
| **ERROR** | Failures requiring attention | API errors, AI failures, payment webhook failures |
| **WARN** | Potential issues | Rate limit approaching, slow AI response, deprecated API usage |
| **INFO** | Notable events | User signup, invoice sent, payment received, report exported |
| **DEBUG** | Detailed diagnostic | SQL queries (dev only), AI prompt/response, webhook payloads |

### 12.3 Key Metrics to Monitor

| Category | Metric | Alert Threshold |
|---|---|---|
| **Availability** | Uptime percentage | < 99.9% |
| **Performance** | P95 API response time | > 500ms for 5 minutes |
| **Errors** | Error rate (5xx / total) | > 5% for 5 minutes |
| **Errors** | Sentry event rate | > 100 events/minute |
| **Database** | Active connections | > 150 (of 200 max) |
| **Database** | Query latency P95 | > 200ms |
| **AI** | GPT-4o token usage/day | > 80% of daily budget |
| **AI** | Categorization failure rate | > 10% uncategorized |
| **Payments** | Stripe webhook failures | Any failure (all retried, but alert on persistent) |
| **Business** | Signups/day | Drop > 50% from weekly average |
| **Business** | DAU | Drop > 30% day-over-day |

### 12.4 Alerting

| Severity | Channel | Criteria |
|---|---|---|
| **P1 — Critical** | PagerDuty / SMS | Service down, data breach indicator, > 50% error rate |
| **P2 — Warning** | Slack #incidents | Elevated errors, slow queries, AI budget approaching limit |
| **P3 — Info** | Slack #engineering | Deploy completed, backup completed, weekly usage report |

### 12.5 Dashboard

A shared Grafana / Datadog dashboard (or Vercel Dashboard + custom) showing:
- Request volume and latency (by endpoint)
- Error rate by status code
- Database connection pool utilization
- GPT-4o token consumption (daily/weekly/monthly)
- Active users (DAU/WAU/MAU)
- Revenue metrics (MRR, new signups, churn)
- Top error types from Sentry

---

## 13. Implementation Phases

### Phase 1: MVP (Weeks 1–8)

**Goal:** Core financial tracking with manual entry.

- [ ] Project scaffolding (Next.js 14 + Tailwind + shadcn/ui)
- [ ] Authentication (Clerk)
- [ ] Database schema + Prisma setup
- [ ] Transaction CRUD (manual entry)
- [ ] Expense categorization (manual + AI-powered)
- [ ] Dashboard with income/expense charts (Recharts)
- [ ] Basic invoice creation
- [ ] Currency support + ExchangeRate-API
- [ ] Supabase Storage for receipts

### Phase 2: Monetization & Payments (Weeks 9–12)

- [ ] Stripe integration (subscriptions)
- [ ] PayPal integration
- [ ] Razorpay integration (India)
- [ ] Subscription tier enforcement
- [ ] Invoicing with PDF generation
- [ ] Payment webhooks

### Phase 3: Intelligence & Reports (Weeks 13–16)

- [ ] AI insights (GPT-4o)
- [ ] Tax estimation engine
- [ ] Financial reports (P&L, cash flow)
- [ ] Report exports (CSV, PDF)
- [ ] Invoice delivery (email via Resend)

### Phase 4: Scale & Polish (Weeks 17–20)

- [ ] Bank account integration (Plaid)
- [ ] Performance optimization (caching, indexing)
- [ ] Monitoring & alerting (Sentry, PostHog)
- [ ] PWA support
- [ ] Mobile app testing
- [ ] Security audit
- [ ] Load testing (100K user simulation)

---

## 14. Success Criteria & KPIs

### 14.1 Technical KPIs

| KPI | Target | Measurement Tool |
|---|---|---|
| **Uptime** | > 99.9% | Vercel / Pingdom |
| **P95 API Latency** | < 300ms | Vercel Analytics |
| **Lighthouse Performance** | > 90 | Lighthouse CI |
| **Error Rate** | < 0.5% | Sentry |
| **Database Query Time P95** | < 200ms | Prisma query logging |
| **AI Categorization Accuracy** | > 90% | Manual review sampling |

### 14.2 Product KPIs

| KPI | Target (12 months) |
|---|---|
| **Registered Users** | 100,000 |
| **Active Users (MAU)** | 30,000 |
| **Paid Subscribers** | 5,000 |
| **MRR** | $25,000+ |
| **NPS Score** | > 50 |
| **Support Ticket Rate** | < 2% of active users/week |

---

## Appendix A: Environment Variables

```
# Application
NEXT_PUBLIC_APP_URL=https://freelanceflow.app
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# Database
DATABASE_URL=postgresql://user:pass@host:5432/freelanceflow
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# AI
OPENAI_API_KEY=sk-...

# Payments
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...

# Currency
EXCHANGERATE_API_KEY=...

# Storage
SUPABASE_STORAGE_BUCKET=freelanceflow-files

# Monitoring
SENTRY_DSN=https://...
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
```

---

## Appendix B: Database Schema (Prisma)

```prisma
// prisma/schema.prisma

model User {
 id String @id @default(cuid())
 clerkId String @unique
 email String @unique
 name String?
 avatarUrl String?
 defaultCurrency String @default("USD")
 timezone String @default("UTC")
 createdAt DateTime @default(now())
 updatedAt DateTime @updatedAt

 transactions Transaction[]
 incomeSources IncomeSource[]
 invoices Invoice[]
 expenses Expense[]
 categories Category[]
 insights Insight[]
 settings UserSettings?

 @@map("users")
}

model Transaction {
 id String @id @default(cuid())
 userId String
 user User @relation(fields: [userId], references: [id], onDelete: Cascade)
 amount Decimal @db.Decimal(12, 2)
 currency String @default("USD")
 description String
 categoryId String?
 category Category? @relation(fields: [categoryId], references: [id])
 type TransactionType
 status TransactionStatus @default(PENDING)
 date DateTime
 source String? // "manual", "plaid", "stripe", etc.
 sourceId String? // External ID
 metadata Json?
 createdAt DateTime @default(now())
 updatedAt DateTime @updatedAt

 @@index([userId, date])
 @@index([userId, categoryId])
 @@map("transactions")
}

model IncomeSource {
 id String @id @default(cuid())
 userId String
 user User @relation(fields: [userId], references: [id], onDelete: Cascade)
 name String // e.g., "Upwork", "Fiverr", "Client A"
 platform String? // "upwork", "fiverr", "direct", etc.
 color String? // For chart legend
 isActive Boolean @default(true)
 createdAt DateTime @default(now())
 updatedAt DateTime @updatedAt

 invoices Invoice[]

 @@index([userId])
 @@map("income_sources")
}

model Invoice {
 id String @id @default(cuid())
 userId String
 user User @relation(fields: [userId], references: [id], onDelete: Cascade)
 incomeSourceId String
 incomeSource IncomeSource @relation(fields: [incomeSourceId], references: [id])
 invoiceNumber String
 amount Decimal @db.Decimal(12, 2)
 currency String @default("USD")
 status InvoiceStatus @default(DRAFT)
 dueDate DateTime
 paidAt DateTime?
 lineItems Json // Array of {description, quantity, unitPrice}
 notes String?
 pdfUrl String? // Supabase Storage URL
 createdAt DateTime @default(now())
 updatedAt DateTime @updatedAt

 @@index([userId, status])
 @@index([userId, dueDate])
 @@map("invoices")
}

model Expense {
 id String @id @default(cuid())
 userId String
 user User @relation(fields: [userId], references: [id], onDelete: Cascade)
 amount Decimal @db.Decimal(12, 2)
 currency String @default("USD")
 description String
 categoryId String?
 category Category? @relation(fields: [categoryId], references: [id])
 date DateTime
 receiptUrl String? // Supabase Storage URL
 isTaxDeductible Boolean @default(false)
 metadata Json?
 createdAt DateTime @default(now())
 updatedAt DateTime @updatedAt

 @@index([userId, date])
 @@index([userId, categoryId])
 @@map("expenses")
}

model Category {
 id String @id @default(cuid())
 userId String
 user User @relation(fields: [userId], references: [id], onDelete: Cascade)
 name String
 color String?
 icon String?
 type CategoryType // INCOME, EXPENSE
 isSystem Boolean @default(false)
 parentId String?
 createdAt DateTime @default(now())
 updatedAt DateTime @updatedAt

 transactions Transaction[]
 expenses Expense[]

 @@index([userId, type])
 @@map("categories")
}

model Insight {
 id String @id @default(cuid())
 userId String
 user User @relation(fields: [userId], references: [id], onDelete: Cascade)
 type InsightType // SPENDING_ANOMALY, TAX_OPPORTUNITY, CASHFLOW_FORECAST, etc.
 title String
 description String
 severity String? // "info", "warning", "critical"
 data Json?
 isRead Boolean @default(false)
 expiresAt DateTime?
 createdAt DateTime @default(now())

 @@index([userId, createdAt])
 @@index([userId, isRead])
 @@map("insights")
}

model UserSettings {
 id String @id @default(cuid())
 userId String @unique
 user User @relation(fields: [userId], references: [id], onDelete: Cascade)
 fiscalYearStart Int @default(1) // Month number (1 = January)
 taxRate Decimal? @db.Decimal(5, 2) // e.g., 25.00 for 25%
 emailNotifications Boolean @default(true)
 weeklyReportEmail Boolean @default(false)
 createdAt DateTime @default(now())
 updatedAt DateTime @updatedAt

 @@map("user_settings")
}

enum TransactionType {
 INCOME
 EXPENSE
 TRANSFER
}

enum TransactionStatus {
 PENDING
 CATEGORIZED
 RECONCILED
 FLAGGED
}

enum InvoiceStatus {
 DRAFT
 SENT
 VIEWED
 PAID
 OVERDUE
 CANCELLED
}

enum CategoryType {
 INCOME
 EXPENSE
}

enum InsightType {
 SPENDING_ANOMALY
 TAX_OPPORTUNITY
 CASHFLOW_FORECAST
 SAVINGS_RECOMMENDATION
 INCOME_TREND
 DEDUCTION_REMINDER
}
```

---

## Appendix C: Security Checklist (Pre-Launch)

- [ ] All API endpoints require authentication
- [ ] Row-Level Security enabled on Supabase
- [ ] Secrets stored in Vercel env vars (not in code)
- [ ] Webhook signatures verified (Stripe, PayPal, Razorpay)
- [ ] CORS restricted to production domains
- [ ] HTTPS enforced (HSTS header)
- [ ] Security headers configured (CSP, X-Frame-Options, X-Content-Type-Options)
- [ ] Dependabot enabled for dependency updates
- [ ] Sentry PII scrubbing configured
- [ ] Rate limiting active on all API routes
- [ ] SQL injection audit passed (Prisma ORM used throughout)
- [ ] XSS audit passed (React auto-escaping verified)
- [ ] Input validation on all endpoints (Zod)
- [ ] Clerk security review completed
- [ ] Penetration test completed (Phase 4)

---

*End of Technical Requirements Document*
