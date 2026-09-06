# FreelanceFlow — Database Schema (PostgreSQL)

## Overview

This document defines the complete PostgreSQL schema for FreelanceFlow.
All monetary amounts are stored as `NUMERIC(12,2)` to avoid floating-point precision issues.
Timestamps use `TIMESTAMPTZ` for timezone safety.
`user_id` on every business table is a `UUID` referencing `auth.users(id)` (Supabase Auth).

---

## Extension: uuid-ossp

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```

---

## 1. Users (extends Supabase Auth)

Supabase manages the core user record in `auth.users(id, email, encrypted_password, email_confirmed_at, ...)`.
FreelanceFlow stores freelancer-specific profile data in a companion table.

```sql
CREATE TABLE public.profiles (
 id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 display_name TEXT,
 avatar_url TEXT,
 business_name TEXT,
 country_code CHAR(2) NOT NULL DEFAULT 'US', -- ISO 3166-1 alpha-2
 base_currency CHAR(3) NOT NULL DEFAULT 'USD', -- ISO 4217
 timezone TEXT NOT NULL DEFAULT 'UTC',
 fiscal_year_start INT NOT NULL DEFAULT 1, -- month (1 = Jan)
 tax_rate NUMERIC(5,4) DEFAULT 0.22, -- e.g. 0.22 = 22%
 hourly_rate NUMERIC(12,2),
 onboarding_completed BOOLEAN DEFAULT FALSE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
 NEW.updated_at = NOW();
 RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at
 BEFORE UPDATE ON public.profiles
 FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

---

## 2. Projects

```sql
CREATE TABLE public.projects (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

 name TEXT NOT NULL,
 client_name TEXT,
 client_email TEXT,

 hourly_rate NUMERIC(12,2) NOT NULL,
 budget NUMERIC(14,2),
 currency CHAR(3) NOT NULL DEFAULT 'USD',

 status TEXT NOT NULL DEFAULT 'active' -- active | paused | completed | archived
 CHECK (status IN ('active','paused','completed','archived')),

 start_date DATE NOT NULL DEFAULT CURRENT_DATE,
 end_date DATE,

 tags TEXT[] DEFAULT '{}',
 notes TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_projects_updated_at
 BEFORE UPDATE ON public.projects
 FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

---

## 3. Time Entries

```sql
CREATE TABLE public.time_entries (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
 user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

 description TEXT NOT NULL DEFAULT '',
 hours NUMERIC(6,2) NOT NULL CHECK (hours > 0),
 date DATE NOT NULL DEFAULT CURRENT_DATE,

 billable BOOLEAN DEFAULT TRUE,
 invoiced BOOLEAN DEFAULT FALSE, -- set TRUE when linked to an invoice

 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_time_entries_updated_at
 BEFORE UPDATE ON public.time_entries
 FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

---

## 4. Invoices

```sql
CREATE TYPE public.invoice_status AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');

CREATE TABLE public.invoices (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE SET NULL,
 user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

 invoice_number TEXT NOT NULL, -- e.g. "INV-2026-001"
 client_name TEXT NOT NULL,
 client_email TEXT NOT NULL,
 client_address JSONB, -- {street, city, state, zip, country}

 items JSONB NOT NULL DEFAULT '[]'::jsonb, -- [{description, quantity, unit_price, line_total}]
 subtotal NUMERIC(14,2) NOT NULL DEFAULT 0,
 tax NUMERIC(14,2) NOT NULL DEFAULT 0,
 discount NUMERIC(14,2) DEFAULT 0,
 total NUMERIC(14,2) NOT NULL DEFAULT 0,
 currency CHAR(3) NOT NULL DEFAULT 'USD',

 status invoice_status NOT NULL DEFAULT 'draft',
 due_date DATE NOT NULL,
 paid_at TIMESTAMPTZ,
 pdf_url TEXT, -- signed S3/Cloudflare R2 URL

 notes TEXT,
 payment_terms TEXT DEFAULT 'Net 30',

 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

 UNIQUE(user_id, invoice_number)
);

CREATE TRIGGER trg_invoices_updated_at
 BEFORE UPDATE ON public.invoices
 FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

---

## 5. Expenses

```sql
CREATE TYPE public.expense_category AS ENUM (
 'software', 'hardware', 'office_supplies', 'travel', 'meals',
 'internet', 'phone', 'insurance', 'education', 'home_office',
 'advertising', 'legal', 'accounting', 'utilities', 'other'
);

CREATE TABLE public.expenses (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

 category expense_category NOT NULL,
 amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
 currency CHAR(3) NOT NULL DEFAULT 'USD',

 description TEXT,
 date DATE NOT NULL DEFAULT CURRENT_DATE,

 receipt_url TEXT,
 receipt_ocr JSONB, -- optional structured OCR data
 is_tax_deductible BOOLEAN DEFAULT TRUE,

 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_expenses_updated_at
 BEFORE UPDATE ON public.expenses
 FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

---

## 6. Income

```sql
CREATE TABLE public.income (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

 source TEXT NOT NULL, -- client name, platform, etc.
 amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
 currency CHAR(3) NOT NULL DEFAULT 'USD',

 description TEXT,
 date DATE NOT NULL DEFAULT CURRENT_DATE,

 invoice_id UUID REFERENCES public.invoices(id) ON DELETE SET NULL,
 project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,

 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 7. Categories (Custom / Enriched)

```sql
CREATE TABLE public.categories (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

 name TEXT NOT NULL,
 type TEXT NOT NULL -- 'expense' | 'income'
 CHECK (type IN ('expense', 'income')),

 color CHAR(7) DEFAULT '#6366f1', -- hex color for UI
 icon TEXT DEFAULT 'circle',

 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

 UNIQUE(user_id, name, type)
);
```

---

## 8. Tax Estimates

```sql
CREATE TABLE public.tax_estimates (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

 quarter INT NOT NULL -- 1, 2, 3, 4
 CHECK (quarter BETWEEN 1 AND 4),
 year INT NOT NULL,

 total_income NUMERIC(14,2) NOT NULL DEFAULT 0,
 total_expenses NUMERIC(14,2) NOT NULL DEFAULT 0,
 total_deductions NUMERIC(14,2) NOT NULL DEFAULT 0,

 estimated_tax NUMERIC(14,2) NOT NULL DEFAULT 0,
 effective_rate NUMERIC(5,4),

 country_code CHAR(2) NOT NULL, -- ISO 3166-1 alpha-2
 region TEXT, -- state / province

 calculation_breakdown JSONB, -- full tax bracket details for audit

 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

 UNIQUE(user_id, quarter, year)
);

CREATE TRIGGER trg_tax_estimates_updated_at
 BEFORE UPDATE ON public.tax_estimates
 FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

---

## 9. Insights (AI-Generated)

```sql
CREATE TYPE public.insight_type AS ENUM (
 'spending_pattern',
 'earning_opportunity',
 'tax_suggestion',
 'budget_alert',
 'client_health',
 'projection',
 'anomaly'
);

CREATE TABLE public.insights (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

 type insight_type NOT NULL,
 title TEXT NOT NULL,
 description TEXT NOT NULL,

 data JSONB DEFAULT '{}'::jsonb, -- structured data powering the insight
 severity TEXT DEFAULT 'info' -- info | warning | critical
 CHECK (severity IN ('info','warning','critical')),

 dismissed BOOLEAN DEFAULT FALSE,

 generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 expires_at TIMESTAMPTZ -- optional TTL
);
```

---

## 10. Subscriptions (Billing)

```sql
CREATE TYPE public.plan_tier AS ENUM ('free', 'pro', 'business', 'enterprise');
CREATE TYPE public.subscription_status AS ENUM ('active', 'past_due', 'canceled', 'incomplete');

CREATE TABLE public.subscriptions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

 plan plan_tier NOT NULL DEFAULT 'free',
 status subscription_status NOT NULL DEFAULT 'active',

 -- Stripe identifiers
 stripe_customer_id TEXT UNIQUE,
 stripe_subscription_id TEXT UNIQUE,

 current_period_start TIMESTAMPTZ,
 current_period_end TIMESTAMPTZ,
 cancel_at_period_end BOOLEAN DEFAULT FALSE,

 seats INT DEFAULT 1,
 monthly_price NUMERIC(10,2), -- per-seat price at subscription time

 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_subscriptions_updated_at
 BEFORE UPDATE ON public.subscriptions
 FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

---

## 11. Webhook Events Log

```sql
CREATE TYPE public.webhook_provider AS ENUM ('stripe', 'paypal', 'resend', 'sendgrid');
CREATE TYPE public.webhook_status AS ENUM ('received', 'processed', 'failed', 'ignored');

CREATE TABLE public.webhook_events (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

 provider webhook_provider NOT NULL,
 event_type TEXT NOT NULL, -- e.g. "invoice.paid"
 event_id TEXT, -- provider's own event ID (idempotency)
 payload JSONB NOT NULL,

 status webhook_status NOT NULL DEFAULT 'received',
 error_message TEXT,
 retry_count INT DEFAULT 0,

 processed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

 UNIQUE(provider, event_id)
);
```

---

## 12. Currency Rates Cache

```sql
CREATE TABLE public.currency_rates (
 base_currency CHAR(3) NOT NULL,
 target_currency CHAR(3) NOT NULL,
 rate NUMERIC(18,8) NOT NULL, -- enough precision for exotic pairs
 fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

 PRIMARY KEY (base_currency, target_currency)
);
```

---

## ROW LEVEL SECURITY (RLS)

Enable RLS on all business tables.

```sql
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.income ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

-- Helper: only the owning user may act
CREATE OR REPLACE FUNCTION auth.uid() RETURNS UUID AS $$
 SELECT COALESCE(
 current_setting('request.jwt.claims', true)::json->>'sub',
 '00000000-0000-0000-0000-000000000000'
 )::UUID;
$$ LANGUAGE sql STABLE;

-- Policies: one per table for brevity; repeat INSERT/UPDATE/DELETE as needed
CREATE POLICY profiles_owner ON public.profiles
 FOR ALL USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY projects_owner ON public.projects
 FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY time_entries_owner ON public.time_entries
 FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY invoices_owner ON public.invoices
 FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY expenses_owner ON public.expenses
 FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY income_owner ON public.income
 FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY categories_owner ON public.categories
 FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY tax_estimates_owner ON public.tax_estimates
 FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY insights_owner ON public.insights
 FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY subscriptions_owner ON public.subscriptions
 FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Webhook events: read-only for users (service role handles writes)
CREATE POLICY webhook_read_owner ON public.webhook_events
 FOR SELECT USING (false); -- users never read webhook logs

-- Service-role bypass (used by edge functions / backend workers)
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.projects FORCE ROW LEVEL SECURITY;
ALTER TABLE public.time_entries FORCE ROW LEVEL SECURITY;
ALTER TABLE public.invoices FORCE ROW LEVEL SECURITY;
ALTER TABLE public.expenses FORCE ROW LEVEL SECURITY;
ALTER TABLE public.income FORCE ROW LEVEL SECURITY;
ALTER TABLE public.categories FORCE ROW LEVEL SECURITY;
ALTER TABLE public.tax_estimates FORCE ROW LEVEL SECURITY;
ALTER TABLE public.insights FORCE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events FORCE ROW LEVEL SECURITY;
```

> **Note:** In Supabase, the service-role key bypasses RLS entirely. Edge functions
> and backend workers should use that key. RLS above protects direct client access
> via `anon` key.

---

## Indexes

```sql
-- User-scoped queries (most common filter)
CREATE INDEX idx_projects_user_id ON public.projects(user_id, status, created_at DESC);
CREATE INDEX idx_time_entries_user_id ON public.time_entries(user_id, date DESC);
CREATE INDEX idx_time_entries_project ON public.time_entries(project_id, date DESC);
CREATE INDEX idx_invoices_user_id ON public.invoices(user_id, status, due_date);
CREATE INDEX idx_invoices_project ON public.invoices(project_id);
CREATE INDEX idx_expenses_user_id ON public.expenses(user_id, date DESC);
CREATE INDEX idx_expenses_category ON public.expenses(user_id, category, date DESC);
CREATE INDEX idx_income_user_id ON public.income(user_id, date DESC);
CREATE INDEX idx_income_source ON public.income(user_id, source);
CREATE INDEX idx_tax_user_quarter ON public.tax_estimates(user_id, year, quarter);
CREATE INDEX idx_insights_user ON public.insights(user_id, type, generated_at DESC);
CREATE INDEX idx_insights_dismissed ON public.insights(user_id, dismissed) WHERE dismissed = FALSE;

-- Currency rate lookups
CREATE INDEX idx_currency_rates_base ON public.currency_rates(base_currency, fetched_at DESC);

-- Webhook idempotency
CREATE UNIQUE INDEX idx_webhook_event_id ON public.webhook_events(provider, event_id);
```

---

## Sample Seed Data

```sql
-- Seed currencies (run after enabling uuid-ossp and pgcrypto)
DO $$
DECLARE
 demo_uuid UUID := gen_random_uuid();
BEGIN
 -- Insert a demo user (use a real Supabase auth user ID in production)
 INSERT INTO public.profiles
 (id, display_name, business_name, country_code, base_currency, timezone, hourly_rate, onboarding_completed)
 VALUES
 ('00000000-0000-0000-0000-000000000001', 'Alex Rivera', 'Rivera Design Co.', 'US', 'USD', 'America/New_York', 125, TRUE)
 ON CONFLICT (id) DO NOTHING;

 -- Projects
 INSERT INTO public.projects (id, user_id, name, client_name, hourly_rate, budget, currency, status, start_date, end_date, tags)
 VALUES
 (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'E-Commerce Redesign', 'ShopVibe Inc.', 150, 15000, 'USD', 'active', '2026-01-10', '2026-06-30', ARRAY['design','ecommerce']),
 (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Mobile App MVP', 'FinStartup', 140, 25000, 'USD', 'active', '2026-03-01', '2026-09-01', ARRAY['mobile','fintech'])
 ON CONFLICT DO NOTHING;

 -- Time entries (first 5 days of March)
 INSERT INTO public.time_entries (project_id, user_id, description, hours, date, billable)
 SELECT p.id, '00000000-0000-0000-0000-000000000001', d.description, d.hours, '2026-03-01'::date + (d.d - 1), TRUE
 FROM (VALUES
 (1, 'Wireframing homepage', 6),
 (2, 'API integration — auth', 5),
 (3, 'Homepage wireframing cont.', 7),
 (4, 'FinAPI error handling', 4),
 (5, 'Weekly planning + client sync', 2)
 ) AS d(d, description, hours)
 CROSS JOIN LATERAL (SELECT id FROM public.projects WHERE user_id = '00000000-0000-0000-0000-000000000001' LIMIT 1) AS p
 ON CONFLICT DO NOTHING;

 -- Expenses
 INSERT INTO public.expenses (user_id, category, amount, description, currency, date, is_tax_deductible)
 VALUES
 ('00000000-0000-0000-0000-000000000001', 'software', 29, 'Figma Professional — monthly', 'USD', '2026-03-01', TRUE),
 ('00000000-0000-0000-0000-000000000001', 'internet', 79, 'Fiber internet — March', 'USD', '2026-03-01', TRUE),
 ('00000000-0000-0000-0000-000000000001', 'software', 49, 'Notion Plus — monthly', 'USD', '2026-03-01', TRUE),
 ('00000000-0000-0000-0000-000000000001', 'education', 199, 'Advanced React course', 'USD', '2026-03-05', TRUE),
 ('00000000-0000-0000-0000-000000000001', 'meals', 34, 'Client lunch meeting', 'USD', '2026-03-15', TRUE),
 ('00000000-0000-0000-0000-000000000001', 'home_office', 450, 'Ergonomic chair', 'USD', '2026-03-10', TRUE)
 ON CONFLICT DO NOTHING;

 -- Income records
 INSERT INTO public.income (user_id, source, amount, currency, date, description)
 VALUES
 ('00000000-0000-0000-0000-000000000001', 'ShopVibe Inc.', 4000, 'USD', '2026-03-05', 'E-commerce retainer — March'),
 ('00000000-0000-0000-0000-000000000001', 'FinStartup', 5500, 'USD', '2026-03-10', 'Mobile app milestone 1')
 ON CONFLICT DO NOTHING;

 -- Sample invoice
 INSERT INTO public.invoices (id, project_id, user_id, invoice_number, client_name, client_email, items, subtotal, tax, total, currency, status, due_date, payment_terms)
 VALUES
 (gen_random_uuid(),
 (SELECT id FROM public.projects WHERE user_id = '00000000-0000-0000-0000-000000000001' LIMIT 1),
 '00000000-0000-0000-0000-000000000001',
 'INV-2026-001',
 'ShopVibe Inc.',
 'billing@shopvibe.com',
 '[{"description":"UI/UX Design — 40 hours","quantity":40,"unit_price":150,"line_total":6000},{"description":"Prototype — Figma","quantity":1,"unit_price":500,"line_total":500}]',
 6500, 195, 6695, 'USD', 'sent', '2026-04-15', 'Net 30')
 ON CONFLICT (user_id, invoice_number) DO NOTHING;

 -- Tax estimate for Q1 2026
 INSERT INTO public.tax_estimates (user_id, quarter, year, total_income, total_expenses, total_deductions, estimated_tax, effective_rate, country_code)
 VALUES
 ('00000000-0000-0000-0000-000000000001', 1, 2026, 9500, 836, 836, (9500 - 836) * 0.22, 0.22, 'US')
 ON CONFLICT (user_id, quarter, year) DO NOTHING;

 -- Subscription
 INSERT INTO public.subscriptions (user_id, plan, status, current_period_start, current_period_end, monthly_price, seats)
 VALUES
 ('00000000-0000-0000-0000-000000000001', 'pro', 'active', NOW(), NOW() + INTERVAL '30 days', 29, 1)
 ON CONFLICT DO NOTHING;

 -- Currency rates
 INSERT INTO public.currency_rates (base_currency, target_currency, rate)
 VALUES
 ('USD', 'EUR', 0.92),
 ('USD', 'GBP', 0.79),
 ('USD', 'INR', 83.12),
 ('EUR', 'USD', 1.087),
 ('GBP', 'USD', 1.266)
 ON CONFLICT DO NOTHING;
END $$;
```

---

## Data Dictionary (Summary)

| Table | Rows per User | Growth Rate | Retention |
|---|---|---|---|
| profiles | 1 | Never | Lifetime |
| projects | 5–200 | Monthly | Lifetime |
| time_entries | 100–5000/mo | Weekly | Lifetime |
| invoices | 5–100 | Monthly | Lifetime |
| expenses | 10–200/mo | Weekly | 7 years (tax) |
| income | 10–200/mo | Weekly | Lifetime |
| categories | 5–30 | Rarely | Lifetime |
| tax_estimates | 4/year | Quarterly | 7 years |
| insights | 20–200/mo | Daily | 90 days (auto-purge) |
| subscriptions | 1 | Rarely | Lifetime |

---

## Maintenance & Automation

```sql
-- Auto-purge stale insights (> 90 days old)
CREATE OR REPLACE FUNCTION purge_stale_insights()
RETURNS void AS $$
BEGIN
 DELETE FROM public.insights
 WHERE generated_at < NOW() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;

-- Schedule via pg_cron (Supabase):
-- SELECT cron.schedule('purge-insights', '0 3 * * 0', $$SELECT purge_stale_insights();$$);

-- Refresh materialized summary for dashboard
CREATE MATERIALIZED VIEW public.dashboard_summary AS
SELECT
 u.id AS user_id,
 COUNT(DISTINCT p.id) AS active_projects,
 SUM(te.hours) AS total_hours_this_month,
 SUM(CASE WHEN te.billable THEN te.hours ELSE 0 END) AS billable_hours,
 COALESCE(SUM(i.total), 0) AS invoices_sent,
 COALESCE(SUM(CASE WHEN i.status = 'paid' THEN i.total ELSE 0 END), 0) AS revenue_paid,
 COALESCE(SUM(e.amount), 0) AS expenses_this_month
FROM auth.users u
LEFT JOIN public.projects p ON p.user_id = u.id AND p.status = 'active'
LEFT JOIN public.time_entries te ON te.user_id = u.id
 AND te.date >= DATE_TRUNC('month', CURRENT_DATE)
LEFT JOIN public.invoices i ON i.user_id = u.id
 AND i.created_at >= DATE_TRUNC('month', CURRENT_DATE)
LEFT JOIN public.expenses e ON e.user_id = u.id
 AND e.date >= DATE_TRUNC('month', CURRENT_DATE)
GROUP BY u.id;

CREATE UNIQUE INDEX idx_dashboard_summary_user ON public.dashboard_summary(user_id);

-- Refresh after any dashboard-relevant write via trigger or cron
-- SELECT cron.schedule('refresh-dashboard', '*/15 * * * *', $$REFRESH MATERIALIZED VIEW CONCURRENTLY public.dashboard_summary;$$);
```
