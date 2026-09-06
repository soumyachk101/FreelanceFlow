# FreelanceFlow — REST API Specification

**Version:** 1.0.0
**Base URL:** `https://api.freelanceflow.app/v1`
**Auth:** Bearer JWT (Supabase Auth — `Authorization: <access_token>`)
**Content-Type:** `application/json`
**Date Format:** `YYYY-MM-DD`
**DateTime Format:** ISO 8601 (`2026-03-15T10:30:00Z`)
**Pagination:** Cursor-based (`?cursor=<uuid>&limit=<n>`)

---

## Standard Responses

```jsonc
// Success envelope
{
 "data": <any>,
 "meta": {
 "cursor": "<next_cursor_uuid|null>",
 "has_more": true | false,
 "total_count": 42 // optional, expensive to compute
 }
}

// Error envelope
{
 "error": {
 "code": "VALIDATION_ERROR",
 "message": "hours must be a positive number",
 "details": { ... }
 }
}
```

---

## Error Codes

| HTTP | Code | Meaning |
|---|---|---|
| 400 | VALIDATION_ERROR | Request body invalid |
| 401 | UNAUTHENTICATED | Missing or expired JWT |
| 403 | FORBIDDEN | Authenticated but not resource owner |
| 404 | NOT_FOUND | Resource does not exist |
| 409 | CONFLICT | Unique constraint violated |
| 422 | UNPROCESSABLE | Business rule violated (e.g. past-due invoice) |
| 429 | RATE_LIMITED | Too many requests |
| 500 | INTERNAL_ERROR | Server-side failure |

---

## Authentication

All endpoints (except `/auth/*`) require a valid Bearer JWT.

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

Supabase Auth handles token refresh automatically on the client. The API validates
tokens on every request via Supabase's `auth.uid()` helper.

---

## Table of Contents

1. [Profiles](#1-profiles)
2. [Projects](#2-projects)
3. [Time Entries](#3-time-entries)
4. [Invoices](#4-invoices)
5. [Expenses](#5-expenses)
6. [Income](#6-income)
7. [Categories](#7-categories)
8. [Tax Estimates](#8-tax-estimates)
9. [Insights](#9-insights)
10. [Subscriptions](#10-subscriptions)
11. [Currency Rates](#11-currency-rates)
12. [Webhooks (Provider-Facing)](#12-webhooks-provider-facing)
13. [Rate Limits](#rate-limits)

---

## 1. Profiles

### GET /profiles/me
Returns the current user's profile.

**Response 200**
```json
{
 "data": {
 "id": "00000000-0000-0000-0000-000000000001",
 "display_name": "Alex Rivera",
 "business_name": "Rivera Design Co.",
 "country_code": "US",
 "base_currency": "USD",
 "timezone": "America/New_York",
 "fiscal_year_start": 1,
 "tax_rate": 0.22,
 "hourly_rate": 125,
 "onboarding_completed": true,
 "created_at": "2026-01-01T00:00:00Z"
 }
}
```

### PATCH /profiles/me
Update profile fields. All fields are optional; omitted fields are left unchanged.

**Request**
```json
{
 "display_name": "Alex Rivera",
 "business_name": "Rivera Design Co.",
 "country_code": "US",
 "base_currency": "EUR",
 "timezone": "Europe/Berlin",
 "tax_rate": 0.42,
 "hourly_rate": 150
}
```

**Response 200** — updated profile object

---

## 2. Projects

### GET /projects
List projects for the authenticated user.

**Query Params**
| Param | Type | Default | Description |
|---|---|---|---|
| status | string | all | `active` \| `paused` \| `completed` \| `archived` |
| cursor | uuid | — | Pagination cursor |
| limit | int | 20 | Max 100 |
| search | string | — | Substring match on `name` or `client_name` |

**Response 200**
```json
{
 "data": [
 {
 "id": "proj-uuid",
 "name": "E-Commerce Redesign",
 "client_name": "ShopVibe Inc.",
 "client_email": "hello@shopvibe.com",
 "hourly_rate": 150,
 "budget": 15000,
 "currency": "USD",
 "status": "active",
 "start_date": "2026-01-10",
 "end_date": "2026-06-30",
 "tags": ["design", "ecommerce"],
 "notes": "High priority — client deadline is firm",
 "created_at": "2026-01-10T00:00:00Z",
 "updated_at": "2026-01-10T00:00:00Z"
 }
 ],
 "meta": { "cursor": "next-uuid", "has_more": true, "total_count": 42 }
}
```

### POST /projects
Create a project.

**Request**
```json
{
 "name": "SaaS Dashboard Redesign",
 "client_name": "CloudMetrics",
 "client_email": "ops@cloudmetrics.io",
 "hourly_rate": 160,
 "budget": 22000,
 "currency": "USD",
 "status": "active",
 "start_date": "2026-09-01",
 "end_date": "2026-12-15",
 "tags": ["saas", "dashboard"],
 "notes": "Phase 1: data viz overhaul"
}
```

**Response 201** — created project object

### GET /projects/{project_id}
**Response 200** — project object. **404** if not found.

### PATCH /projects/{project_id}
**Request** — any subset of project fields.
**Response 200** — updated project object. **404 / 403** otherwise.

### DELETE /projects/{project_id}
**Response 204** No Content. **404 / 403** otherwise.

---

## 3. Time Entries

### GET /time-entries
List time entries.

**Query Params**
| Param | Type | Default | Description |
|---|---|---|---|
| project_id | uuid | — | Filter by project |
| start_date | date | — | Inclusive lower bound |
| end_date | date | — | Inclusive upper bound |
| billable | bool | — | `true` or `false` |
| invoiced | bool | — | `true` or `false` |
| cursor | uuid | — | Pagination cursor |
| limit | int | 20 | Max 200 |

**Response 200**
```json
{
 "data": [
 {
 "id": "te-uuid",
 "project_id": "proj-uuid",
 "description": "Wireframing homepage",
 "hours": 6,
 "date": "2026-03-01",
 "billable": true,
 "invoiced": false,
 "created_at": "2026-03-01T10:00:00Z"
 }
 ],
 "meta": { "cursor": "...", "has_more": false }
}
```

### POST /time-entries
Create one time entry.

**Request**
```json
{
 "project_id": "proj-uuid",
 "description": "Refining checkout flow wireframe",
 "hours": 4.5,
 "date": "2026-03-10",
 "billable": true
}
```

**Response 201**

### PATCH /time-entries/{time_entry_id}
**Response 200**

### DELETE /time-entries/{time_entry_id}
**Response 204**

### POST /time-entries/bulk
Batch-create up to 100 time entries in a single request.

**Request**
```json
{
 "entries": [
 { "project_id": "proj-uuid", "description": "Task A", "hours": 3, "date": "2026-03-11", "billable": true },
 { "project_id": "proj-uuid", "description": "Task B", "hours": 5, "date": "2026-03-12", "billable": true }
 ]
}
```

**Response 201** — array of created entries

### GET /time-entries/summary
Aggregated summary for dashboard charts.

**Query Params:** `start_date`, `end_date`, `group_by` (`day` | `week` | `month`)

**Response 200**
```json
{
 "data": [
 { "period": "2026-03-03", "total_hours": 24.5, "billable_hours": 22.0 },
 { "period": "2026-03-10", "total_hours": 38.0, "billable_hours": 36.5 }
 ]
}
```

---

## 4. Invoices

### GET /invoices
List invoices.

**Query Params**
| Param | Type | Default |
|---|---|---|
| status | string | all (`draft` \| `sent` \| `paid` \| `overdue` \| `cancelled`) |
| project_id | uuid | — |
| start_date | date | — |
| end_date | date | — |
| cursor | uuid | — |
| limit | int | 20 |

**Response 200**
```json
{
 "data": [
 {
 "id": "inv-uuid",
 "project_id": "proj-uuid",
 "invoice_number": "INV-2026-001",
 "client_name": "ShopVibe Inc.",
 "client_email": "billing@shopvibe.com",
 "client_address": { "street": "123 Main St", "city": "Portland", "state": "OR", "zip": "97201", "country": "US" },
 "items": [
 { "description": "UI/UX Design — 40h", "quantity": 40, "unit_price": 150, "line_total": 6000 }
 ],
 "subtotal": 6500,
 "tax": 195,
 "discount": 0,
 "total": 6695,
 "currency": "USD",
 "status": "sent",
 "due_date": "2026-04-15",
 "paid_at": null,
 "pdf_url": "https://cdn.freelanceflow.app/invoices/inv-uuid.pdf?sig=...",
 "notes": null,
 "payment_terms": "Net 30",
 "created_at": "2026-03-15T10:00:00Z"
 }
 ],
 "meta": { "cursor": "...", "has_more": false }
}
```

### POST /invoices
Create an invoice (status defaults to `draft`).

**Request**
```json
{
 "project_id": "proj-uuid",
 "client_name": "ShopVibe Inc.",
 "client_email": "billing@shopvibe.com",
 "client_address": { "street": "...", "city": "...", "state": "OR", "zip": "97201", "country": "US" },
 "items": [
 { "description": "UI/UX Design — 40h", "quantity": 40, "unit_price": 150, "line_total": 6000 },
 { "description": "Figma prototype", "quantity": 1, "unit_price": 500, "line_total": 500 }
 ],
 "tax": 195,
 "discount": 0,
 "currency": "USD",
 "due_date": "2026-04-15",
 "payment_terms": "Net 30",
 "notes": "Thank you for your business!"
}
```

> Server computes `subtotal`, `total` from items.

**Response 201**

### GET /invoices/{invoice_id}
**Response 200**

### PATCH /invoices/{invoice_id}
**Request** — any subset of invoice fields. Changing `status` from `sent` to `paid`
requires `paid_at` to be set.
**Response 200**

### POST /invoices/{invoice_id}/send
Marks invoice `sent`, triggers email via Resend.
**Response 200** — updated invoice (status = `sent`)

### POST /invoices/{invoice_id}/pdf
Generates a signed PDF and returns the `pdf_url`.
**Response 200** — `{ "pdf_url": "..." }`

### DELETE /invoices/{invoice_id}
Only allowed if status is `draft`.
**Response 204**

---

## 5. Expenses

### GET /expenses
List expenses.

**Query Params**
| Param | Type | Default |
|---|---|---|
| category | string | — |
| start_date | date | — |
| end_date | date | — |
| is_tax_deductible | bool | — |
| cursor | uuid | — |
| limit | int | 20 |

**Response 200**
```json
{
 "data": [
 {
 "id": "exp-uuid",
 "category": "software",
 "amount": 29,
 "currency": "USD",
 "description": "Figma Professional — monthly",
 "date": "2026-03-01",
 "receipt_url": "https://cdn.freelanceflow.app/receipts/...",
 "receipt_ocr": { "vendor": "Figma", "date": "2026-03-01", "total": 29 },
 "is_tax_deductible": true,
 "created_at": "2026-03-01T00:00:00Z"
 }
 ],
 "meta": { "cursor": "...", "has_more": false }
}
```

### POST /expenses
Create an expense.

**Request**
```json
{
 "category": "software",
 "amount": 49,
 "currency": "USD",
 "description": "Notion Plus — monthly",
 "date": "2026-03-01",
 "is_tax_deductible": true,
 "receipt_url": "https://cdn.freelanceflow.app/receipts/..."
}
```

**Response 201**

### PATCH /expenses/{expense_id}
**Response 200**

### DELETE /expenses/{expense_id}
**Response 204**

### GET /expenses/summary
Aggregated expense breakdown.

**Query Params:** `start_date`, `end_date`, `group_by` (`category` | `month`)

**Response 200**
```json
{
 "data": [
 { "category": "software", "total": 78, "count": 2 },
 { "category": "internet", "total": 79, "count": 1 }
 ]
}
```

---

## 6. Income

### GET /income
List income records.

**Query Params:** `start_date`, `end_date`, `source`, `project_id`, `cursor`, `limit`

**Response 200**
```json
{
 "data": [
 {
 "id": "inc-uuid",
 "source": "ShopVibe Inc.",
 "amount": 4000,
 "currency": "USD",
 "description": "E-commerce retainer — March",
 "date": "2026-03-05",
 "invoice_id": "inv-uuid",
 "project_id": "proj-uuid",
 "created_at": "2026-03-05T00:00:00Z"
 }
 ],
 "meta": { "cursor": "...", "has_more": false }
}
```

### POST /income
**Request**
```json
{
 "source": "ShopVibe Inc.",
 "amount": 4000,
 "currency": "USD",
 "description": "E-commerce retainer — March",
 "date": "2026-03-05",
 "project_id": "proj-uuid",
 "invoice_id": "inv-uuid"
}
```

**Response 201**

### PATCH /income/{income_id}
**Response 200**

### DELETE /income/{income_id}
**Response 204**

### GET /income/summary
Revenue summary by period.

**Query Params:** `start_date`, `end_date`, `group_by` (`day` | `week` | `month` | `source`)

**Response 200**
```json
{
 "data": [
 { "period": "2026-03", "total": 9500, "count": 2 },
 { "period": "2026-04", "total": 12000, "count": 3 }
 ]
}
```

---

## 7. Categories

### GET /categories
List custom categories (plus defaults seeded per user).

**Query Params:** `type` (`expense` | `income`)

**Response 200**
```json
{
 "data": [
 { "id": "cat-uuid", "name": "Software", "type": "expense", "color": "#6366f1", "icon": "laptop" },
 { "id": "cat-uuid2", "name": "Consulting", "type": "income", "color": "#10b981", "icon": "briefcase" }
 ]
}
```

### POST /categories
**Request**
```json
{ "name": "Consulting", "type": "income", "color": "#10b981", "icon": "briefcase" }
```

**Response 201**

### PATCH /categories/{category_id}
**Response 200**

### DELETE /categories/{category_id}
**Response 204**

---

## 8. Tax Estimates

### GET /tax-estimates
List tax estimates.

**Query Params:** `year`, `quarter`, `cursor`, `limit`

**Response 200**
```json
{
 "data": [
 {
 "id": "te-uuid",
 "quarter": 1,
 "year": 2026,
 "total_income": 9500,
 "total_expenses": 836,
 "total_deductions": 836,
 "estimated_tax": 1905.68,
 "effective_rate": 0.22,
 "country_code": "US",
 "region": null,
 "calculation_breakdown": {
 "federal": { "brackets": [...], "tax": 1525 },
 "state": { "rate": 0.05, "tax": 380.68 }
 },
 "created_at": "2026-04-01T00:00:00Z",
 "updated_at": "2026-04-01T00:00:00Z"
 }
 ]
}
```

### POST /tax-estimates/generate
Trigger AI-backed tax estimation for a given quarter.

**Request**
```json
{
 "quarter": 1,
 "year": 2026,
 "country_code": "US",
 "region": "CA"
}
```

**Response 201** — created estimate with `calculation_breakdown` populated.

### GET /tax-estimates/{estimate_id}
**Response 200**

### PATCH /tax-estimates/{estimate_id}
**Request** — e.g. `{ "estimated_tax": 2000 }` (manual override).
**Response 200**

---

## 9. Insights

### GET /insights
List AI-generated insights.

**Query Params**
| Param | Type | Default |
|---|---|---|
| type | string | all (spending_pattern, earning_opportunity, tax_suggestion, budget_alert, client_health, projection, anomaly) |
| dismissed | bool | false |
| cursor | uuid | — |
| limit | int | 20 |

**Response 200**
```json
{
 "data": [
 {
 "id": "ins-uuid",
 "type": "budget_alert",
 "title": "Budget Alert: CloudMetrics Over Budget",
 "description": "Your project is projected to exceed budget by $3,200 based on current burn rate. Consider renegotiating the scope.",
 "data": {
 "project_id": "proj-uuid",
 "current_spend": 21800,
 "projected_spend": 28200,
 "budget": 25000
 },
 "severity": "warning",
 "dismissed": false,
 "generated_at": "2026-09-06T08:00:00Z",
 "expires_at": "2026-10-06T08:00:00Z"
 }
 ]
}
```

### PATCH /insights/{insight_id}/dismiss
Marks insight as dismissed.

**Response 200**

### POST /insights/regenerate
Force regeneration of all insights for the current user.

**Response 202 Accepted**
```json
{ "message": "Insight generation queued" }
```

---

## 10. Subscriptions

### GET /subscriptions/current
Return the current user's subscription.

**Response 200**
```json
{
 "id": "sub-uuid",
 "plan": "pro",
 "status": "active",
 "stripe_customer_id": "cus_ABC123",
 "stripe_subscription_id": "sub_ABC123",
 "current_period_start": "2026-09-06T00:00:00Z",
 "current_period_end": "2026-10-06T00:00:00Z",
 "cancel_at_period_end": false,
 "seats": 1,
 "monthly_price": 29
}
```

### POST /subscriptions/upgrade
Change plan. Returns Stripe Checkout session URL.

**Request**
```json
{ "plan": "business" }
```

**Response 200**
```json
{ "checkout_url": "https://checkout.stripe.com/c/pay/..." }
```

### POST /subscriptions/cancel
Cancels at period end (user retains access until `current_period_end`).

**Response 200** — `{ "cancel_at_period_end": true }`

### POST /subscriptions/portal
Opens Stripe Customer Portal for self-service billing management.

**Response 200** — `{ "portal_url": "https://billing.stripe.com/p/..." }`

---

## 11. Currency Rates

### GET /currency-rates
Returns latest exchange rates for the user's base currency.

**Query Params:** `base_currency` (default: user's base currency), `targets` (comma-separated ISO codes)

**Response 200**
```json
{
 "base_currency": "USD",
 "rates": [
 { "target": "EUR", "rate": 0.92, "fetched_at": "2026-09-06T00:00:00Z" },
 { "target": "GBP", "rate": 0.79, "fetched_at": "2026-09-06T00:00:00Z" },
 { "target": "INR", "rate": 83.12, "fetched_at": "2026-09-06T00:00:00Z" }
 ]
}
```

### POST /currency-rates/refresh
Force-refresh rates from the external provider (exchangerate.host or similar).

**Response 200**

---

## 12. Webhooks (Provider-Facing)

These endpoints receive POSTs from Stripe and PayPal. They use service-role
auth (no Bearer token required — authenticated by provider signature).

### POST /webhooks/stripe
Verifies `stripe-signature` header, stores event in `webhook_events`, triggers
the appropriate handler.

**Supported events:** `invoice.paid`, `customer.subscription.updated`, `customer.subscription.deleted`

**Response 200** — `{ "received": true }`

### POST /webhooks/paypal
Similar to Stripe, verifies PayPal webhook signature.

**Response 200**

---

## Rate Limits

| Tier | Requests / minute | Notes |
|---|---|---|
| Free | 60 | IP-based when unauthenticated |
| Pro | 300 | Per authenticated user |
| Business | 1000 | Per authenticated user |
| Enterprise | 5000 | Per authenticated user |

**Rate limit headers returned on every response:**

```
X-RateLimit-Limit: 300
X-RateLimit-Remaining: 287
X-RateLimit-Reset: 1725624000
```

Endpoints that perform heavy computation (`/insights/regenerate`, `/tax-estimates/generate`,
`/invoices/{id}/pdf`) are further limited to **5 requests/hour per user**.

---

## OpenAPI Sketch (Summary)

```yaml
openapi: 3.0.3
info:
 title: FreelanceFlow API
 version: 1.0.0
 servers:
 - url: https://api.freelanceflow.app/v1
 paths:
 /profiles/me:
 get:
 summary: Get current user profile
 security: [{ bearerAuth: [] }]
 responses:
 '200': { description: Profile object }
 patch:
 summary: Update profile
 security: [{ bearerAuth: [] }]
 requestBody: { content: { application/json: { schema: { $ref: '#/components/schemas/ProfileUpdate' } } } }
 responses:
 '200': { description: Updated profile }
 /projects:
 get:
 summary: List projects
 security: [{ bearerAuth: [] }]
 parameters:
 - { name: status, in: query, schema: { type: string, enum: [active,paused,completed,archived] } }
 responses:
 '200': { description: Paginated project list }
 post:
 summary: Create project
 security: [{ bearerAuth: [] }]
 requestBody: { content: { application/json: { schema: { $ref: '#/components/schemas/ProjectCreate' } } } }
 responses:
 '201': { description: Created project }
 /time-entries:
 get: { ... }
 post: { ... }
 /invoices: { ... }
 /expenses: { ... }
 /income: { ... }
 /categories: { ... }
 /tax-estimates: { ... }
 /insights: { ... }
 /subscriptions/current: { ... }
 /currency-rates: { ... }
 /webhooks/stripe: { post: { ... } }
 /webhooks/paypal: { post: { ... } }
 components:
 securitySchemes:
 bearerAuth:
 type: http
 scheme: bearer
 bearerFormat: JWT
 schemas:
 ProfileUpdate: { type: object }
 ProjectCreate: { type: object }
 # ... (full schema definitions omitted for brevity)
```
