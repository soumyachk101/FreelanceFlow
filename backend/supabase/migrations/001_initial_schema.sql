-- FreelanceFlow Initial Schema
-- Migration: 001_initial_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for additional crypto functions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- USERS TABLE (extends Supabase auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
 id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 email TEXT NOT NULL UNIQUE,
 full_name TEXT NOT NULL,
 company_name TEXT,
 tax_id TEXT,
 subscription_tier TEXT NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro', 'enterprise')),
 currency_preference TEXT NOT NULL DEFAULT 'USD',
 timezone TEXT NOT NULL DEFAULT 'UTC',
 avatar_url TEXT,
 metadata JSONB DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_subscription_tier ON public.users(subscription_tier);

-- ============================================
-- PROJECTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.projects (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
 user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 name TEXT NOT NULL,
 client_name TEXT NOT NULL,
 client_email TEXT,
 description TEXT,
 hourly_rate DECIMAL(10, 2),
 status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
 start_date TIMESTAMPTZ,
 end_date TIMESTAMPTZ,
 metadata JSONB DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_projects_user_status ON public.projects(user_id, status);

-- ============================================
-- TIME ENTRIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.time_entries (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
 user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
 description TEXT NOT NULL,
 start_time TIMESTAMPTZ NOT NULL,
 end_time TIMESTAMPTZ,
 duration_minutes INTEGER GENERATED ALWAYS AS (
 CASE
 WHEN end_time IS NOT NULL THEN EXTRACT(EPOCH FROM (end_time - start_time))::INTEGER / 60
 ELSE NULL
 END
 ) STORED,
 billable BOOLEAN NOT NULL DEFAULT true,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_time_entries_user_id ON public.time_entries(user_id);
CREATE INDEX idx_time_entries_project_id ON public.time_entries(project_id);
CREATE INDEX idx_time_entries_user_start ON public.time_entries(user_id, start_time DESC);
CREATE INDEX idx_time_entries_billable ON public.time_entries(user_id, billable);

-- ============================================
-- INVOICES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.invoices (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
 user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
 invoice_number TEXT UNIQUE,
 client_name TEXT NOT NULL,
 client_email TEXT NOT NULL,
 line_items JSONB NOT NULL DEFAULT '[]'::jsonb,
 subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0,
 tax_rate DECIMAL(5, 2) NOT NULL DEFAULT 0,
 tax_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
 discount_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
 total DECIMAL(12, 2) NOT NULL DEFAULT 0,
 currency TEXT NOT NULL DEFAULT 'USD',
 status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
 due_date TIMESTAMPTZ NOT NULL,
 paid_at TIMESTAMPTZ,
 stripe_payment_intent_id TEXT,
 notes TEXT,
 metadata JSONB DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invoices_user_id ON public.invoices(user_id);
CREATE INDEX idx_invoices_project_id ON public.invoices(project_id);
CREATE INDEX idx_invoices_status ON public.invoices(status);
CREATE INDEX idx_invoices_user_status ON public.invoices(user_id, status);
CREATE INDEX idx_invoices_due_date ON public.invoices(user_id, due_date);
CREATE INDEX idx_invoices_created_at ON public.invoices(user_id, created_at DESC);

-- ============================================
-- EXPENSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.expenses (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
 user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
 category TEXT NOT NULL CHECK (category IN ('software', 'hardware', 'office', 'travel', 'marketing', 'utilities', 'insurance', 'professional_services', 'other')),
 amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
 currency TEXT NOT NULL DEFAULT 'USD',
 description TEXT NOT NULL,
 vendor TEXT,
 receipt_url TEXT,
 expense_date TIMESTAMPTZ NOT NULL,
 tax_deductible BOOLEAN NOT NULL DEFAULT true,
 metadata JSONB DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_expenses_user_id ON public.expenses(user_id);
CREATE INDEX idx_expenses_project_id ON public.expenses(project_id);
CREATE INDEX idx_expenses_category ON public.expenses(category);
CREATE INDEX idx_expenses_user_date ON public.expenses(user_id, expense_date DESC);
CREATE INDEX idx_expenses_tax_deductible ON public.expenses(user_id, tax_deductible);

-- ============================================
-- INCOME TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.income (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
 user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
 amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
 currency TEXT NOT NULL DEFAULT 'USD',
 description TEXT NOT NULL,
 source TEXT NOT NULL,
 income_date TIMESTAMPTZ NOT NULL,
 tax_withheld DECIMAL(12, 2) DEFAULT 0,
 metadata JSONB DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_income_user_id ON public.income(user_id);
CREATE INDEX idx_income_project_id ON public.income(project_id);
CREATE INDEX idx_income_user_date ON public.income(user_id, income_date DESC);
CREATE INDEX idx_income_source ON public.income(user_id, source);

-- ============================================
-- TAX ESTIMATES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.tax_estimates (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
 user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 tax_year INTEGER NOT NULL,
 estimated_income DECIMAL(14, 2) NOT NULL DEFAULT 0,
 estimated_expenses DECIMAL(14, 2) NOT NULL DEFAULT 0,
 taxable_income DECIMAL(14, 2) NOT NULL DEFAULT 0,
 estimated_tax DECIMAL(14, 2) NOT NULL DEFAULT 0,
 effective_rate DECIMAL(5, 2) NOT NULL DEFAULT 0,
 currency TEXT NOT NULL DEFAULT 'USD',
 breakdown JSONB DEFAULT '[]'::jsonb,
 notes TEXT,
 metadata JSONB DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(user_id, tax_year)
);

CREATE INDEX idx_tax_estimates_user_id ON public.tax_estimates(user_id);
CREATE INDEX idx_tax_estimates_user_year ON public.tax_estimates(user_id, tax_year DESC);

-- ============================================
-- INSIGHTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.insights (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
 user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 type TEXT NOT NULL CHECK (type IN ('revenue_trend', 'expense_analysis', 'tax_suggestion', 'productivity', 'cash_flow')),
 title TEXT NOT NULL,
 description TEXT NOT NULL,
 data JSONB DEFAULT '{}'::jsonb,
 confidence_score DECIMAL(3, 2),
 is_read BOOLEAN NOT NULL DEFAULT false,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_insights_user_id ON public.insights(user_id);
CREATE INDEX idx_insights_user_type ON public.insights(user_id, type);
CREATE INDEX idx_insights_user_created ON public.insights(user_id, created_at DESC);

-- ============================================
-- SUBSCRIPTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.subscriptions (
 id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
 user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
 stripe_customer_id TEXT NOT NULL,
 stripe_subscription_id TEXT NOT NULL,
 tier TEXT NOT NULL CHECK (tier IN ('free', 'pro', 'enterprise')),
 status TEXT NOT NULL CHECK (status IN ('active', 'past_due', 'canceled', 'incomplete', 'trialing')),
 current_period_start TIMESTAMPTZ NOT NULL,
 current_period_end TIMESTAMPTZ NOT NULL,
 cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
 metadata JSONB DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe_customer ON public.subscriptions(stripe_customer_id);
CREATE INDEX idx_subscriptions_status ON public.subscriptions(status);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.income ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can only see/edit their own data
CREATE POLICY "Users can view own profile" ON public.users
 FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
 FOR UPDATE USING (auth.uid() = id);

-- Projects
CREATE POLICY "Users can view own projects" ON public.projects
 FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own projects" ON public.projects
 FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON public.projects
 FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON public.projects
 FOR DELETE USING (auth.uid() = user_id);

-- Time entries
CREATE POLICY "Users can view own time entries" ON public.time_entries
 FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own time entries" ON public.time_entries
 FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own time entries" ON public.time_entries
 FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own time entries" ON public.time_entries
 FOR DELETE USING (auth.uid() = user_id);

-- Invoices
CREATE POLICY "Users can view own invoices" ON public.invoices
 FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own invoices" ON public.invoices
 FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own invoices" ON public.invoices
 FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own invoices" ON public.invoices
 FOR DELETE USING (auth.uid() = user_id);

-- Expenses
CREATE POLICY "Users can view own expenses" ON public.expenses
 FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own expenses" ON public.expenses
 FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own expenses" ON public.expenses
 FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own expenses" ON public.expenses
 FOR DELETE USING (auth.uid() = user_id);

-- Income
CREATE POLICY "Users can view own income" ON public.income
 FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own income" ON public.income
 FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own income" ON public.income
 FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own income" ON public.income
 FOR DELETE USING (auth.uid() = user_id);

-- Tax estimates
CREATE POLICY "Users can view own tax estimates" ON public.tax_estimates
 FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own tax estimates" ON public.tax_estimates
 FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tax estimates" ON public.tax_estimates
 FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tax estimates" ON public.tax_estimates
 FOR DELETE USING (auth.uid() = user_id);

-- Insights
CREATE POLICY "Users can view own insights" ON public.insights
 FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own insights" ON public.insights
 FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own insights" ON public.insights
 FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own insights" ON public.insights
 FOR DELETE USING (auth.uid() = user_id);

-- Subscriptions
CREATE POLICY "Users can view own subscriptions" ON public.subscriptions
 FOR SELECT USING (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
 INSERT INTO public.users (id, email, full_name)
 VALUES (
 NEW.id,
 NEW.email,
 COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
 )
 ON CONFLICT (id) DO NOTHING;
 RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
 AFTER INSERT ON auth.users
 FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
 NEW.updated_at = NOW();
 RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
 FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects
 FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON public.invoices
 FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_expenses_updated_at BEFORE UPDATE ON public.expenses
 FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_income_updated_at BEFORE UPDATE ON public.income
 FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tax_estimates_updated_at BEFORE UPDATE ON public.tax_estimates
 FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions
 FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Generate invoice number on insert
CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS TRIGGER AS $$
DECLARE
 year TEXT;
 seq INTEGER;
BEGIN
 IF NEW.invoice_number IS NULL THEN
 year := TO_CHAR(NOW(), 'YYYY');
 SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM 'INV-' || year || '-(\d+)') AS INTEGER)), 0) + 1
 INTO seq
 FROM public.invoices
 WHERE invoice_number LIKE 'INV-' || year || '-%';
 NEW.invoice_number := 'INV-' || year || '-' || LPAD(seq::TEXT, 4, '0');
 END IF;
 RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_invoice_number BEFORE INSERT ON public.invoices
 FOR EACH ROW EXECUTE FUNCTION public.generate_invoice_number();

-- ============================================
-- VIEWS FOR ANALYTICS
-- ============================================

-- Monthly expense summary
CREATE OR REPLACE VIEW public.monthly_expense_summary AS
SELECT
 user_id,
 DATE_TRUNC('month', expense_date) AS month,
 category,
 currency,
 SUM(amount) AS total_amount,
 COUNT(*) AS expense_count
FROM public.expenses
GROUP BY user_id, DATE_TRUNC('month', expense_date), category, currency;

-- Monthly income summary
CREATE OR REPLACE VIEW public.monthly_income_summary AS
SELECT
 user_id,
 DATE_TRUNC('month', income_date) AS month,
 currency,
 SUM(amount) AS total_amount,
 COUNT(*) AS income_count
FROM public.income
GROUP BY user_id, DATE_TRUNC('month', income_date), currency;

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Composite indexes for common queries
CREATE INDEX idx_invoices_user_created_status ON public.invoices(user_id, created_at DESC, status);
CREATE INDEX idx_expenses_user_date_category ON public.expenses(user_id, expense_date DESC, category);
CREATE INDEX idx_income_user_date_source ON public.income(user_id, income_date DESC, source);

-- ============================================
-- GRANTS
-- ============================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO authenticated, service_role;

-- Migration completed
COMMENT ON SCHEMA public IS 'FreelanceFlow application schema - Migration 001';
