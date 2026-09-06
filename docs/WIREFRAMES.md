# FreelanceFlow — ASCII Wireframes

> Low-fidelity page layouts for all major screens
> Document version: 1.0

---

## Table of Contents

1. [Landing Page](#1-landing-page)
2. [Login / Signup](#2-login--signup)
3. [Onboarding Wizard](#3-onboarding-wizard)
4. [Dashboard](#4-dashboard)
5. [Projects List](#5-projects-list)
6. [Project Detail](#6-project-detail)
7. [Invoices List](#7-invoices-list)
8. [Invoice Form](#8-invoice-form)
9. [Invoice Detail / View](#9-invoice-detail--view)
10. [Expenses List](#10-expenses-list)
11. [Expense Form](#11-expense-form)
12. [Reports](#12-reports)
13. [Settings](#13-settings)
14. [Search & Notifications](#14-search--notifications)
15. [Modals & Overlays](#15-modals--overlays)
16. [Empty States](#16-empty-states)
17. [Mobile Views](#17-mobile-views)

---

## Conventions

```
┌─────────────────────────────┐ = container / card border
│ Content area │ = content area
│ > Label │ = form label
│ [Button] │ = button
│ 🔍 Input │ = input field
│ ○ Option │ = radio button
│ ☑ Checkbox │ = checkbox
│ ▼ Dropdown │ = dropdown selector
│ ... │ = truncated content
│ ( ) │ = placeholder / empty state
│ *** │ = image / chart placeholder
│ #️⃣ │ = number indicator
│ ➕ FAB │ = floating action button
│ ─ │ = divider
│ 🟢 🟡 🔴 │ = status indicators
```

---

## 1. Landing Page

```
┌─────────────────────────────────────────────────────────────────┐
│ 🎯 FreelanceFlow │ Sign In │ Get Started │ 64px │
├─────────────────────────────────────────────────────────────────┤
│ │
│ │
│ *** HERO IMAGE (illustration or dashboard mockup) *** │
│ │
│ Manage Your Freelance Finances │
│ With Confidence │
│ │
│ Track income, send invoices, and get a clear picture │
│ of your financial health — all in one place. │
│ │
│ [Get Started Free] [Watch Demo ▶] │
│ │
│ No credit card required • Free for 30 days │
│ │
│ │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ │ $1.2M+ │ │ 50K+ │ │ 4.9/5 │ │ SOC 2 │ │
│ │ Invoices│ │ Users │ │ Rating │ │ Secure │ │
│ │ Processed│ │ │ │ │ │
│ └─────────┘ └─────────┘ └─────────┘ └─────────┘ │
│ │
│ │
│ *** FEATURES SECTION *** │
│ │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ │
│ │ 📊 Smart │ │ 📄 Easy │ │ 🔒 Secure │ │
│ │ Invoicing │ │ Expense │ │ & Private │ │
│ │ │ │ Tracking │ │ │ │
│ │ Create │ │ Categorise │ │ Bank-grade │ │
│ │ professional │ │ expenses │ │ encryption │ │
│ │ invoices in │ │ with auto- │ │ protects your │ │
│ │ seconds │ │ categorization│ │ data │ │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘ │
│ │
│ *** HOW IT WORKS *** │
│ │
│ Step 1 → Step 2 → Step 3 │
│ Sign Up Create First Send Invoices │
│ │
│ *** TESTIMONIALS *** │
│ │
│ "FreelanceFlow saved me 5 hours │
│ every week on invoicing." │
│ — Sarah K., Designer │
│ │
│ *** CTA SECTION *** │
│ │
│ Ready to take control? │
│ [Start Free Trial] │
│ │
├─────────────────────────────────────────────────────────────────┤
│ FreelanceFlow © 2026 │
│ Privacy Terms Contact │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Login / Signup

### Login Screen

```
┌─────────────────────────────────────────────────────────────────┐
│ │
│ 🎯 FreelanceFlow │
│ │
│ │
│ Welcome back │
│ Sign in to your account │
│ │
│ Email │
│ ┌─────────────────────────────┐ │
│ │ alex@example.com │ │
│ └─────────────────────────────┘ │
│ │
│ Password │
│ ┌─────────────────────────────┐ │
│ │ •••••••• │ │
│ └─────────────────────────────┘ │
│ │
│ ☑ Remember me │ Forgot password? │
│ │
│ [Sign In] │
│ │
│ ─── or continue with ─── │
│ │
│ [🔵 Google] [⚫ GitHub] │
│ │
│ Don't have an account? [Sign up] │
│ │
└─────────────────────────────────────────────────────────────────┘
```

### Signup Screen

```
┌─────────────────────────────────────────────────────────────────┐
│ │
│ 🎯 FreelanceFlow │
│ │
│ Create your account │
│ Start your 30-day free trial │
│ │
│ Full Name │
│ ┌─────────────────────────────┐ │
│ │ Alex Freelancer │ │
│ └─────────────────────────────┘ │
│ │
│ Email │
│ ┌─────────────────────────────┐ │
│ │ alex@example.com │ │
│ └─────────────────────────────┘ │
│ │
│ Password │
│ ┌─────────────────────────────┐ │
│ │ •••••••• │ │
│ └─────────────────────────────┘ │
│ Min 8 characters │
│ │
│ ☑ I agree to Terms & Privacy Policy │
│ │
│ [Create Account] │
│ │
│ Already have an account? [Sign in] │
│ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Onboarding Wizard

```
┌─────────────────────────────────────────────────────────────────┐
│ │
│ Progress: ━━━━●─────── 3 of 5 │
│ │
│ Step 3: Business Details │
│ │
│ Business Name │
│ ┌─────────────────────────────┐ │
│ │ Alex Freelance Design │ │
│ └─────────────────────────────┘ │
│ │
│ Business Type │
│ ○ Sole Proprietor ○ LLC ○ Corporation │
│ ○ Partnership ○ Other │
│ │
│ Tax ID (optional) │
│ ┌─────────────────────────────┐ │
│ │ XX-XXXXXXX │ │
│ └─────────────────────────────┘ │
│ │
│ Default Currency │
│ ▼ USD ($) — United States Dollar │
│ │
│ Timezone │
│ ▼ (UTC-5) Eastern Time │
│ │
│ │
│ [← Back] [Continue →] │
│ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Dashboard

```
┌──────────┬───────────────────────────────────────────────────────┐
│ Sidebar │ ┌──────────────────────────────────────────────────┐ │
│ │ │ 🔍 Search... 🔔 (3) 👤 Alex ▼ │ Top Bar │ │
│ │ ├──────────────────────────────────────────────────┤ │
│ Freelance│ │ │ │
│ Flow 👤 ▼ │ │ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ │ │
│ │ │ │ │$12,450│ │$3,200│ │ 47 │ │ 12 │ │ │
│ 📊 Dash │ │ │Total │ │Total │ │Outst.│ │Active│ │ Stats │ │
│ 📁 Proj │ │ │Revenue│ │Expens│ │Invoic│ │Client│ │ │ │
│ 📄 Invo │ │ └──────┘ └──────┘ └──────┘ └──────┘ │ │
│ 💸 Expe │ │ ▲ 12% ▲ 8% ▼ 3 ▲ 2 │ │
│ 📈 Repo │ │ ├─────────────────────────┬────────────────┤ │ │
│ ⚙️ Sett │ │ │ *** Revenue Chart *** │ │ Upcoming │ │ │
│ │ │ │ │ Invoices │ │ │
│ │ │ │ │ ──$10k ╱ ╲ │ │ ────────── │ │ │
│ Upgrade │ │ │ │ ╱ │ │ │ #104 Acme │ │ │
│ to Pro │ │ │ $5k ────╱────╲────── │ │ Due Sep 15 │ │ │
│ │ │ │ │ ╱ │ │ $4,900 │ │ │
│ │ │ │ $0 ─────┴────┴────┴ │ │ #103 Beta │ │ │
│ │ │ │ J F M A M J │ │ Due Sep 18 │ │ │
│ │ │ │ │ │ $2,100 │ │ │
│ │ │ ├─────────────────────────┤ │ ────────── │ │ │
│ │ │ │ Recent Activity │ │ Tax Estimate │ │ │
│ │ │ │ ─────────────────── │ │ ────────── │ │ │
│ │ │ │ 🟢 Payment rec. #103 │ │ $6,950 │ │ │
│ │ │ │ from Beta Co │ │ Estimated │ │ │
│ │ │ │ $2,100 │ │ Q4 taxes │ │ │
│ │ │ │ │ │ │ │ │
│ │ │ │ 🟡 Invoice sent #105 │ │ [View Details]│ │ │
│ │ │ │ to Gamma Inc │ │ │ │ │
│ │ │ │ │ │ │ │ │
│ │ │ │ 🟢 Invoice #101 paid │ │ │ │ │
│ │ │ │ $1,500 │ │ │ │ │
│ │ └──────────────────────────────────────────────────┘ │ │
│ │ │ │
│ │ └───────────────────────────────────────────────────────┘ │
└──────────┴───────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│ ➕ FAB │
│ ┌──────────┐ │
│ │ New Invoice │ │
│ │ New Expense │ │
│ │ New Project │ │
│ │ Import CSV │ │
│ └──────────┘ │
└──────────────────────────────────────────────────────────────────┘
```

---

## 5. Projects List

```
┌─────────────────────────────────────────────────────────────────┐
│ 🔍 Search... 🔔 (3) 👤 Alex ▼ │
├─────────────────────────────────────────────────────────────────┤
│ Projects [+ New Project]│
│ │
│ 🔍 Search projects... [Filter ▼] [Sort ▼] │
│ ─────────────────────────────────────────────────────────────── │
│ All (47) │ Active (32) │ Completed (12) │ Archived (3) │
│ ─────────────────────────────────────────────────────────────── │
│ │
│ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ │
│ │ Web Design │ │Mobile App │ │SEO Audit │ │
│ │ Acme Corp │ │Beta Co │ │Gamma Inc │ │
│ │ │ │ │ │ │ │
│ │ ████████░░ 80% │ │ ████░░░░░░ 40% │ │ ██████████ 100%│ │
│ │ │ │ │ │ │ │
│ │ Budget: $8,500 │ │ Budget: $12,000 │ │ Budget: $2,400 │ │
│ │ Invoiced: $6,375 │ │ Invoiced: $3,600 │ │ Invoiced: $2,400 │ │
│ │ Due: Dec 31 │ │ Due: Mar 15 │ │ Complete ✓ │ │
│ └─────────────────┘ └─────────────────┘ └─────────────────┘ │
│ │
│ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ │
│ │Logo Design │ │Consulting │ │Website Redesign│ │
│ │Delta Ltd │ │Epsilon Inc │ │Zeta Corp │ │
│ │ ... │ │ ... │ │ ... │ │
│ └─────────────────┘ └─────────────────┘ └─────────────────┘ │
│ │
│ ─────────────────────────────────────────────────────────────── │
│ Showing 1-12 of 47 [←] [1] [2] [3] [4] [→] │
└─────────────────────────────────────────────────────────────────┘
```

---

## 6. Project Detail

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back │ Web Design for Acme Corp [Edit] │
├─────────────────────────────────────────────────────────────────┤
│ │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ 🎯 Web Design for Acme Corp │ │
│ │ Acme Corp │ Active │ │
│ │ │ │
│ │ Description: │ │
│ │ Complete redesign of the company website including UI/UX, │ │
│ │ frontend development, and API integration. │ │
│ │ │ │
│ │ Tags: [design] [frontend] [api] │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │ │
│ │$8,500 │ │$12/hr │ │80% │ │Dec 31│ │ │
│ │Budget │ │Rate │ │Progress│ │Due │ │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │ │
│ │
│ ┌─────────────────────────────────────┐ ┌───────────────────┐ │
│ │ *** Hours Logged Chart *** │ │ Recent Entries │ │
│ │ │ │ ───────────────── │ │
│ │ Week │ Hours │ │ Sep 04 │ │ │
│ │ ██████ 40h │ │ Sep 03 │ 8h │ │
│ │ █████ 32h │ │ Sep 02 │ 6h │ │
│ │ ██████ 38h │ │ Sep 01 │ 10h │ │
│ │ ... │ │ Aug 31 │ 6h │ │
│ │ │ │ [View All] │ │
│ │ Total: 320h │ │ │ │
│ │ $6,375 invoiced │ │ │ │
│ └─────────────────────────────────────┘ └───────────────────┘ │
│ │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ Invoices │
│ │ ─────────────────────────────────────────────────────── │ │
│ │ #104 │ Acme Corp │ $4,900 │ Sent │ Sep 15 │ │
│ │ #103 │ Acme Corp │ $1,475 │ Paid │ Aug 30 │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ [+ Log Hours] [+ Add Expense] [+ Create Invoice] │
│ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. Invoices List

```
┌─────────────────────────────────────────────────────────────────┐
│ 🔍 Search... 🔔 (3) 👤 Alex ▼ │
├─────────────────────────────────────────────────────────────────┤
│ Invoices [+ New Invoice]│
│ │
│ 🔍 Search invoices... [Status ▼] [Date Range ▼] [Client ▼] │
│ ─────────────────────────────────────────────────────────────── │
│ All (47) │ Draft (3) │ Sent (15) │ Paid (26) │ Overdue (3) │
│ ─────────────────────────────────────────────────────────────── │
│ │
│ # │ Client │ Project │ Amount │ Status │ Due Date │ Actions │
│ ─────────────────────────────────────────────────────────────────│
│ #105 │ Gamma Inc │ SEO Audit │ $3,200 │ 🟡 Pending │ Sep 12 │ ⋮ │
│ #104 │ Acme Corp │ Web Design│ $9,900 │ 🔵 Sent │ Sep 15 │ ⋮ │
│ #103 │ Beta Co │ Mobile App│ $3,500 │ 🟢 Paid │ Aug 30 │ ⋮ │
│ #102 │ Delta Ltd │ Consulting│ $1,200 │ 🔴 Overdue│ Aug 15 │ ⋮ │
│ #101 │ Acme Corp │ Web Design│ $1,500 │ 🟢 Paid │ Aug 01 │ ⋮ │
│ #100 │ Epsilon │ Consulting│ $2,800 │ 🟢 Paid │ Jul 28 │ ⋮ │
│ ... │ ... │ ... │ ... │ ... │ ... │ │
│ ─────────────────────────────────────────────────────────────────│
│ Showing 1-10 of 47 [←] [1] [2] [3] [4] [5] [→] │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. Invoice Form

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Cancel │ New Invoice │
├─────────────────────────────────────────────────────────────────┤
│ │
│ Step 1: Client │
│ │
│ Client * │
│ ▼ Select a client... │
│ │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ + Create new client │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ ─────────────────────────────────────────────────────────────── │
│ │
│ Step 2: Line Items │
│ │
│ # │ Description │ Qty │ Rate │ Total │ │
│ ─────────────────────────────────────────────────────────────── │
│ 1 │ [UI Design Phase 1 ] │ [1 ] │ [$4,000 ] │ $4,000 │ │
│ 2 │ [Frontend Development ] │ [1 ] │ [$3,500 ] │ $3,500 │ │
│ 3 │ [API Integration ] │ [1 ] │ [$1,500 ] │ $1,500 │ │
│ │ │ │ │ │ │
│ [+ Add Line Item] │ │ │ │ │ │
│ │ │ │ │ │ │
│ Subtotal: $9,000.00 │ │ │ │ │ │
│ │ │ │ │ │ │
│ Tax Rate │ │ │ │ │ │
│ ▼ 10% │ │ │ │ │ │
│ │ │ │ │ │ │
│ Tax Amount: $900.00 │ │ │ │ │ │
│ │ │ │ │ │ │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ Total: $9,900.00 │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ ─────────────────────────────────────────────────────────────── │
│ │
│ Step 3: Details │
│ │
│ Issue Date │ Due Date │
│ ┌─────────────┐ ┌─────────────┐ │
│ │ Sep 06, 2026│ │ Sep 15, 2026│ │
│ └─────────────┘ └─────────────┘ │
│ │
│ Currency │
│ ▼ USD ($) │
│ │
│ Notes (optional) │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ Thank you for your business! │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ [Save as Draft] [Preview] [Send Invoice] │
│ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Invoice Detail / View

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back │ Invoice #104 │ [Edit] [Send] [Download PDF]│
├─────────────────────────────────────────────────────────────────┤
│ │
│ ● Sent │ Due Sep 15, 2026 │
│ │
│ ┌─────────────────────┐ ┌─────────────────────┐ │
│ │ From: │ │ Bill To: │ │
│ │ Alex Freelance │ │ Acme Corp │ │
│ │ alex@example.com │ │ billing@acme.com │ │
│ │ 123 Main St │ │ 456 Oak Ave │ │
│ │ New York, NY │ │ Chicago, IL │ │
│ └─────────────────────┘ └─────────────────────┘ │
│ │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ # │ Description │ Qty │ Rate │ Total │ │
│ │────────────────────────────────────────────────────────────│ │
│ │ 1 │ UI Design Phase 1 │ 1 │ $4,000 │ $4,000 │ │
│ │ 2 │ Frontend Development │ 1 │ $3,500 │ $3,500 │ │
│ │ 3 │ API Integration │ 1 │ $1,500 │ $1,500 │ │
│ │────────────────────────────────────────────────────────────│ │
│ │ │ Subtotal: │ $9,000.00 │ │
│ │ │ Tax (10%): │ $900.00 │ │
│ │ │ TOTAL: │ $9,900.00 │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ Notes: │
│ Thank you for your business! │
│ │
│ ─────────────────────────────────────────────────────────────── │
│ │
│ Invoice Timeline │
│ │
│ Sep 06 Created ○───────○───────○───────? │
│ Sep 08 Sent ─────────○───────○───────? │
│ Sep 10 Viewed ──────────────○───────? │
│ Sep 15 Due ────────────────────────? │
│ │
│ [Mark as Paid] [Send Reminder] │
│ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. Expenses List

```
┌─────────────────────────────────────────────────────────────────┐
│ 🔍 Search... 🔔 (3) 👤 Alex ▼ │
├─────────────────────────────────────────────────────────────────┤
│ Expenses [+ New Expense]│
│ │
│ 🔍 Search expenses... [Category ▼] [Date Range ▼] │
│ ─────────────────────────────────────────────────────────────── │
│ │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ Total This Month: $2,847.50 │ │
│ │ Budget Remaining: $1,152.50 │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ Date │ Description │ Category │ Amount │ Project │ │
│ ─────────────────────────────────────────────────────────────────│
│ Sep 04 │ Adobe Creative Cloud │ Software │ $54.99 │ Web Design │ │
│ Sep 02 │ Figma Team Plan │ Software │ $45.00 │ Web Design │ │
│ Aug 30 │ Client Lunch │ Meals │ $67.50 │ Web Design │ │
│ Aug 28 │ Domain renewal │ Software │ $15.00 │ — │ │
│ Aug 25 │ Co-working space │ Office │ $250.00 │ — │ │
│ Aug 20 │ Figma Plugin │ Software │ $12.00 │ — │ │
│ Aug 15 │ Uber to client │ Travel │ $24.50 │ Web Design │ │
│ ... │ ... │ ... │ ... │ ... │ │
│ ─────────────────────────────────────────────────────────────────│
│ [Import CSV] [+ New Expense] │
│ Showing 1-20 of 156 [←] [1] [2] [3] [→] │
└─────────────────────────────────────────────────────────────────┘
```

---

## 11. Expense Form

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Cancel │ New Expense │
├─────────────────────────────────────────────────────────────────┤
│ │
│ Amount * │
│ ┌─────────────────────────────┐ │
│ │ $ 0.00 │ │
│ └─────────────────────────────┘ │
│ │
│ Description * │
│ ┌─────────────────────────────┐ │
│ │ Adobe Creative Cloud │ │
│ └─────────────────────────────┘ │
│ │
│ Category * │
│ ▼ Select category... │
│ ┌──────────────────┐ │
│ │ 📁 Software │ │
│ │ 💼 Office │ │
│ │ 🚗 Travel │ │
│ │ 🍽️ Meals │ │
│ │ 📦 Supplies │ │
│ │ 🏠 Home Office │ │
│ │ 📱 Hardware │ │
│ │ 📚 Education │ │
│ │ 💬 Marketing │ │
│ │ ➕ Add new category │ │
│ └──────────────────┘ │
│ │
│ Date * │
│ ┌─────────────┐ │
│ │ Sep 06, 2026│ │
│ └─────────────┘ │
│ │
│ Link to Project (optional) │
│ ▼ Select project... │
│ │
│ Receipt (optional) │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ │ │
│ │ 📎 Drop file here or click to browse │ │
│ │ │ │
│ │ PNG, JPG, PDF up to 10MB │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ Tags (optional) │
│ ┌─────────────────────────────┐ │
│ │ design, subscription │ │
│ └─────────────────────────────┘ │
│ │
│ Notes (optional) │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ Monthly subscription │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ [Save Expense] │
│ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 12. Reports

```
┌─────────────────────────────────────────────────────────────────┐
│ 🔍 Search... 🔔 (3) 👤 Alex ▼ │
├─────────────────────────────────────────────────────────────────┤
│ Reports │
│ │
│ Period: [This Year ▼] │ [Export CSV] [Export PDF] │
│ ─────────────────────────────────────────────────────────────── │
│ │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ │$45,230 │ │$12,400 │ │$32,830 │ │$6,950 │ │
│ │Total │ │Total │ │Net │ │Est. │ │
│ │Revenue │ │Expenses │ │Profit │ │Taxes │ │
│ │ ▲ 12% │ │ ▲ 8% │ │ ▲ 18% │ │ │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
│ │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ Revenue vs Expenses │ │
│ │ ─────────────────────────────────────────────────────── │ │
│ │ │ │
│ │ $15k ┤ ╱ ╲ │ │
│ │ │ ╱ ╲ ╱╲ │ │
│ │ $10k ┤ ╱ ───╱───────╱── │ │
│ │ │ ╱────╱ ╲ │ │
│ │ $5k ┤ ╱────╱───────╱────╱── │ │
│ │ │ ╱ ╲ │ │
│ │ $0 ─┴────┴────┴────┴────┴────┴────┴── │ │
│ │ J F M A M J J A S O N D │ │
│ │ │ Revenue │ Expenses │ │
│ └───────────────────────────────────────────────────────────┘ │
│ │
│ ┌─────────────────────────┐ ┌──────────────────────────┐ │
│ │ Expense Breakdown │ │ Project Profitability │ │
│ │ ───────────────────── │ │ ────────────────────── │ │
│ │ *** Doughnut Chart *** │ │ # │ Project │ Profit │ │
│ │ │ │ │────────────────────────────── │ │
│ │ Software ████████ 32% │ │ 1 │ Web Design │ $2,125 │ │
│ │ Hardware ████ 15% │ │ 2 │ Mobile App │ $8,400 │ │
│ │ Travel █████ 12% │ │ 3 │ SEO Audit │ $400 │ │
│ │ Meals ████ 10% │ │ 4 │ Logo Design │ $1,800 │ │
│ │ Office ██ 8% │ │ 5 │ Consulting │ $4,500 │ │
│ │ Other ████████ 23% │ │ ... │ ... │ ... │ │
│ └─────────────────────────┘ └──────────────────────────┘ │
│ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 13. Settings

```
┌──────────┬───────────────────────────────────────────────────────┐
│ Sidebar │ │
│ │ │
│ Freelance│ Settings │
│ Flow 👤 │ │
│ ▼ │ │
│ │ ┌──────────────────────────────────────────────────────┐ │
│ 📊 Dash │ │ Profile │
│ 📁 Proj │ │ │
│ 📄 Invo │ │ Avatar │
│ 💸 Expe │ │ ┌────┐ │
│ 📈 Repo │ │ │ 👤 │ │ │
│ ⚙️ Sett │ │ └────┘ │ │
│ │ │ │ │
│ │ │ First Name * │
│ │ │ ┌─────────────────────────────┐ │ │
│ │ │ │ Alex │ │ │
│ │ │ └─────────────────────────────┘ │ │
│ │ │ │ │
│ │ │ Last Name * │ │
│ │ │ ┌─────────────────────────────┐ │ │
│ │ │ │ Freelancer │ │ │
│ │ │ └─────────────────────────────┘ │ │
│ │ │ │ │
│ │ │ Email * │ │
│ │ │ ┌─────────────────────────────┐ │ │
│ │ │ │ alex@example.com │ │ │
│ │ │ └─────────────────────────────┘ │ │
│ │ │ │ │
│ │ │ [Save Changes] │ │
│ │ └──────────────────────────────────────────────────────┘ │
│ │ │
│ │ ┌──────────────────────────────────────────────────────┐ │
│ │ │ Business │ │
│ │ │ │ │
│ │ │ Business Name │ │
│ │ │ ┌─────────────────────────────┐ │ │
│ │ │ │ Alex Freelance Design │ │ │
│ │ │ └─────────────────────────────┘ │ │
│ │ │ │ │
│ │ │ Currency │ │
│ │ │ ▼ USD ($) — United States │ │
│ │ │ │ │
│ │ │ Tax ID (optional) │ │
│ │ │ ┌─────────────────────────────┐ │ │
│ │ │ │ XX-XXXXXXX │ │ │
│ │ │ └─────────────────────────────┘ │ │
│ │ │ │ │
│ │ │ [Save Changes] │ │
│ │ └──────────────────────────────────────────────────────┘ │
│ │ │
│ │ ┌──────────────────────────────────────────────────────┐ │
│ │ │ Notifications │ │
│ │ │ │ │
│ │ │ ☑ Email reminders for due invoices │ │
│ │ │ ☑ Payment received alerts │ │
│ │ │ ☑ Weekly financial summary │ │
│ │ │ ☐ Budget overrun warnings │ │
│ │ │ │ │
│ │ │ [Save Changes] │ │
│ │ └──────────────────────────────────────────────────────┘ │
│ │ │
│ │ ┌──────────────────────────────────────────────────────┐ │
│ │ │ Integrations │ │
│ │ │ │ │
│ │ │ ┌──────────┐ ┌──────────┐ │ │
│ │ │ │ ⚡ Bank │ │ 📊 Quick │ │ │
│ │ │ │ Connection│ │ Books │ │ │
│ │ │ │ │ │ │ │
│ │ │ │ Connected│ │ Connect │ │ │
│ │ │ │ [Manage] │ │ [Connect]│ │ │
│ │ │ └──────────┘ └──────────┘ │ │
│ │ └──────────────────────────────────────────────────────┘ │
│ │ │
│ │ ┌──────────────────────────────────────────────────────┐ │
│ │ │ Billing │ │
│ │ │ │ │
│ │ │ Current Plan: Free │ │
│ │ │ │ │
│ │ │ ┌──────────────────┐ ┌──────────────────┐ │ │
│ │ │ │ Free │ │ Pro │ │ │
│ │ │ │ $0/mo │ │ $12/mo │ │ │
│ │ │ │ │ │ │ │ │
│ │ │ │ 5 projects │ │ Unlimited │ │ │
│ │ │ │ Basic reports │ │ Advanced │ │ │
│ │ │ │ │ │ │ │ │
│ │ │ │ [Current] │ │ [Upgrade] │ │ │
│ │ │ └──────────────────┘ └──────────────────┘ │ │
│ │ └──────────────────────────────────────────────────────┘ │
└──────────┴───────────────────────────────────────────────────────┘
```

---

## 14. Search & Notifications

### Search Overlay

```
┌─────────────────────────────────────────────────────────────────┐
│ ESC to close │
│ 🔍 Search invoices, projects, clients... │
│ ─────────────────────────────────────────────────────────────── │
│ Recent Searches │
│ ├── Acme Corp │
│ ├── Invoice #104 │
│ └── Web Design │
│ │
│ Quick Actions │
│ ├── ➕ New Invoice │
│ ├── 💸 New Expense │
│ └── 📁 New Project │
│ │
│ Results for "Acme Corp" │
│ ├── 📄 Invoice #104 — $9,900 — Sent │
│ ├── 📁 Web Design Project — $8,500 │
│ └── 👤 Client — Acme Corp │
└─────────────────────────────────────────────────────────────────┘
```

### Notifications Dropdown

```
┌─────────────────────────────────────────────────────────────────┐
│ Notifications [Mark all as read] │
│ ─────────────────────────────────────────────────────────────── │
│ │
│ 🟡 Invoice #105 due in 3 days │
│ Gamma Inc — $3,200 │
│ Sep 12, 2026 │
│ │
│ 🟢 Payment received for #103 │
│ Beta Co — $2,100 │
│ Sep 06, 2026 │
│ │
│ 🔵 Invoice #104 was viewed │
│ Acme Corp opened the invoice │
│ Sep 05, 2026 │
│ │
│ 🟡 Project "Mobile App" — 90% budget used │
│ Beta Co — $10,800 of $12,000 │
│ Sep 04, 2026 │
│ │
│ [View all notifications] │
└─────────────────────────────────────────────────────────────────┘
```

---

## 15. Modals & Overlays

### Confirmation Modal

```
┌─────────────────────────────────────────────┐
│ × │
│ Confirm Deletion │
│ ─────────────────────────────────────────── │
│ │
│ Are you sure you want to delete │
│ Invoice #104? │
│ │
│ This action cannot be undone. │
│ │
│ [Cancel] [Delete Invoice] │
└─────────────────────────────────────────────┘
```

### New Client Modal

```
┌─────────────────────────────────────────────┐
│ × │
│ Add New Client │
│ ─────────────────────────────────────────── │
│ │
│ Client Name * │
│ ┌─────────────────────────────────────────┐ │
│ │ Acme Corporation │ │
│ └─────────────────────────────────────────┘ │
│ │
│ Email * │
│ ┌─────────────────────────────────────────┐ │
│ │ billing@acme.com │ │
│ └─────────────────────────────────────────┘ │
│ │
│ Company (optional) │
│ ┌─────────────────────────────────────────┐ │
│ │ Acme Corporation │ │
│ └─────────────────────────────────────────┘ │
│ │
│ Phone (optional) │
│ ┌─────────────────────────────────────────┐ │
│ │ +1 (555) 123-4567 │ │
│ └─────────────────────────────────────────┘ │
│ │
│ [Cancel] [Add Client] │
└─────────────────────────────────────────────┘
```

---

## 16. Empty States

### No Invoices

```
┌─────────────────────────────────────────────┐
│ │
│ 📭 │
│ No invoices yet │
│ │
│ You haven't created any invoices. │
│ Get started by creating your first one. │
│ │
│ [+ Create Your First Invoice] │
│ │
└─────────────────────────────────────────────┘
```

### No Projects

```
┌─────────────────────────────────────────────┐
│ │
│ 📁 │
│ No projects yet │
│ │
│ Projects help you track work, │
│ time, and profitability for each client. │
│ │
│ [+ Create Your First Project] │
│ │
└─────────────────────────────────────────────┘
```

### No Expenses

```
┌─────────────────────────────────────────────┐
│ │
│ 💸 │
│ No expenses recorded │
│ │
│ Start tracking your business expenses │
│ to get accurate profit calculations. │
│ │
│ [+ Add Your First Expense] │
│ │
└─────────────────────────────────────────────┘
```

### Onboarding Checklist (Dashboard empty state)

```
┌─────────────────────────────────────────────┐
│ 🎯 Welcome to FreelanceFlow! │
│ Let's get you set up. │
│ ─────────────────────────────────────────── │
│ │
│ ┌─────────────────────────────────────────┐ │
│ │ ✅ Create your account │ │
│ │ ├── Done │ │
│ │ │ │
│ │ ⬜ Add your first client │ │
│ │ ├── [Add Client] │ │
│ │ │ │
│ │ ⬜ Create your first invoice │ │
│ │ ├── [Create Invoice] │ │
│ │ │ │
│ │ ⬜ Set up notifications │ │
│ │ ├── [Configure] │ │
│ │ │ │
│ │ ⬜ Connect your bank (optional) │ │
│ │ ├── [Connect] │ │
│ └─────────────────────────────────────────┘ │
│ │
│ 1 of 5 completed │
│ │
│ Skip for now → │
│ │
└─────────────────────────────────────────────┘
```

---

## 17. Mobile Views

### Mobile Bottom Navigation

```
┌──────────────────────────┐
│ Dashboard │
│ │
│ *** Content area *** │
│ │
│ │
│ │
│ ┌──────────────────────┐ │
│ │ 📊 │ 📁 │ 📄 │ ➕ │ 📈 │ ⚙️ │ │ Bottom Nav │
│ │ Dash│Proj│Inv │ │Repo│Sett│ │
│ └──────────────────────┘ │
└──────────────────────────┘
```

### Mobile Invoice List

```
┌──────────────────────────┐
│ ← Invoices │
│ [+ New] │
│ 🔍 Search... │
│ ──────────────────────── │
│ │
│ ┌──────────────────────┐ │
│ │ #105 Gamma Inc │ │
│ │ $3,200 🟡 Pending │ │
│ │ Due Sep 12 │ │
│ └──────────────────────┘ │
│ │
│ ┌──────────────────────┐ │
│ │ #104 Acme Corp │ │
│ │ $9,900 🔵 Sent │ │
│ │ Due Sep 15 │ │
│ └──────────────────────┘ │
│ │
│ ┌──────────────────────┐ │
│ │ #103 Beta Co │ │
│ │ $3,500 🟢 Paid │ │
│ │ Paid Aug 30 │ │
│ └──────────────────────┘ │
│ │
│ ... │
│ ──────────────────────── │
│ [1] [2] [3] [→] │
└──────────────────────────┘
```

### Mobile Dashboard Stats

```
┌──────────────────────────┐
│ Dashboard │
│ │
│ ┌────────┐ ┌────────┐ │
│ │$12,450 │ │$3,200 │ │
│ │Income │ │Expens │ │
│ └────────┘ └────────┘ │
│ │
│ ┌────────┐ ┌────────┐ │
│ │ 47 │ │ 12 │ │
│ │Invoices│ │Clients│ │
│ └────────┘ └────────┘ │
│ │
│ *** Revenue Chart *** │
│ │
│ Upcoming │
│ ────────── │
│ #104 Acme $4,900 │
│ Due Sep 15 │
│ │
│ #103 Beta $2,100 │
│ Due Sep 18 │
│ │
│ Tax Estimate │
│ ────────── │
│ $6,950 │
│ │
│ [+ FAB] │
└──────────────────────────┘
```

---

## Appendix — Screen Inventory

| # | Screen | Purpose |
|---|--------|---------|
| 1 | Landing Page | Marketing, signup entry |
| 2 | Login | User authentication |
| 3 | Signup | New user registration |
| 4 | Onboarding Wizard | 5-step setup flow |
| 5 | Dashboard | Financial overview, KPIs |
| 6 | Projects List | Browse/search projects |
| 7 | Project Detail | Project info, hours, invoices |
| 8 | Invoices List | Browse/search invoices |
| 9 | Invoice Form | Create/edit invoice |
| 10 | Invoice Detail | View single invoice |
| 11 | Expenses List | Browse/search expenses |
| 12 | Expense Form | Add/edit expense |
| 13 | Reports | Analytics, charts, exports |
| 14 | Settings | Profile, business, integrations |
| 15 | Search Overlay | Global search |
| 16 | Notifications | Activity feed |
| 17 | Modal: Confirm | Delete confirmations |
| 18 | Modal: New Client | Quick client creation |
| 19 | Empty States | No-data placeholders |
| 20 | Mobile Views | Responsive adaptations |
