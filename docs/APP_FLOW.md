# FreelanceFlow — App Flow & User Journeys

> Personal Finance Dashboard for Freelancers
> Document version: 1.0

---

## Table of Contents

1. [User Personas](#1-user-personas)
2. [Core User Flows](#2-core-user-flows)
3. [Mermaid Flow Diagrams](#3-mermaid-flow-diagrams)
4. [Entry Points & Navigation Map](#4-entry-points--navigation-map)
5. [Error & Edge-Case Flows](#5-error--edge-case-flows)

---

## 1. User Personas

| Persona | Description | Primary Goal |
|---------|-------------|--------------|
| **Solo Freelancer** | Works alone, juggles 3–5 clients, invoices manually | Track income, send invoices, see cash-flow projections |
| **Creative Contractor** | Designer/developer, high project churn, irregular payments | Visualise project profitability, automate reminders |
| **Freelance Consultant** | Fewer clients, higher rates, quarterly tax obligations | Forecast taxes, reconcile bank imports |

---

## 2. Core User Flows

### Flow 1 — Onboarding & First Setup

```
Landing → Sign Up → Profile Setup → Connect Bank (optional) → Dashboard
```

1. User lands on `/` and clicks **Get Started**.
2. Completes a 3-step onboarding: personal info, business details, preferences.
3. Is redirected to the Dashboard with an empty state that prompts the first action.

### Flow 2 — Dashboard View & Navigation

```
Login → Dashboard
 ├─ Sidebar Navigation (persistent)
 │ ├─ Dashboard (home)
 │ ├─ Projects
 │ ├─ Invoices
 │ ├─ Expenses
 │ ├─ Reports
 │ └─ Settings
 ├─ Top Bar (search, notifications, profile)
 └─ Main Content Area
```

### Flow 3 — Create & Send Invoice

```
Dashboard → Invoices → New Invoice
 ├─ Select Client (or create new)
 ├─ Add Line Items (description, qty, rate)
 ├─ Set Due Date
 ├─ Preview
 ├─ Send / Save Draft
 └─ Confirmation
```

### Flow 4 — Record & Categorise Expense

```
Dashboard → Expenses → Add Expense
 ├─ Enter Amount & Description
 ├─ Select Category
 ├─ Attach Receipt (optional)
 ├─ Link to Project (optional)
 └─ Save
```

### Flow 5 — View Reports & Insights

```
Dashboard → Reports
 ├─ Income vs Expenses (chart)
 ├─ Project Profitability (table + chart)
 ├─ Tax Estimate (summary card)
 └─ Export CSV / PDF
```

### Flow 6 — Settings & Profile Management

```
Dashboard → Settings
 ├─ Profile (name, email, avatar)
 ├─ Business Info (name, tax ID, currency)
 ├─ Notifications (invoice reminders, payment alerts)
 ├─ Integrations (bank, accounting tools)
 └─ Billing (subscription plan)
```

---

## 3. Mermaid Flow Diagrams

### 3.1 Onboarding Flow

```mermaid
flowchart TD
 A["👋 Landing Page"] --> B{"Signed In?"}
 B -->|No| C["Sign Up / Log In"]
 B -->|Yes| D["Dashboard"]
 C --> E["Onboarding Step 1<br/>Personal Info"]
 E --> F["Onboarding Step 2<br/>Business Details"]
 F --> G["Onboarding Step 3<br/>Preferences"]
 G --> D

 D --> H["Sidebar Navigation"]
 H --> DASH["📊 Dashboard"]
 H --> PROJ["📁 Projects"]
 H --> INV["📄 Invoices"]
 H --> EXP["💸 Expenses"]
 H --> REP["📈 Reports"]
 H --> SET["⚙️ Settings"]
```

### 3.2 Invoice Lifecycle

```mermaid
stateDiagram-v2
 [*] --> Draft : Create Invoice
 Draft --> Sent : Send
 Sent --> Viewed : Client Opens
 Sent --> Overdue : Due Date Passed
 Viewed --> Paid : Payment Received
 Viewed --> Overdue : Due Date Passed
 Overdue --> Paid : Payment Received
 Overdue --> Cancelled : Cancel
 Paid --> [*]
 Cancelled --> [*]
```

### 3.3 Project Management Flow

```mermaid
flowchart TD
 A["Create Project"] --> B["Set Budget & Timeline"]
 B --> C["Active Project"]
 C --> D{"Add Entries"}
 D --> E["Log Hours"]
 D --> F["Add Expenses"]
 D --> G["Create Invoices"]
 E --> H["Generate Invoice from Hours"]
 F --> I["Track Project Costs"]
 G --> J["Send Invoice to Client"]
 J --> K{"Project Complete?"}
 K -->|No| C
 K -->|Yes| L["Mark Complete"]
 L --> M["Final Profitability Report"]
 M --> N["Archive"]
```

### 3.4 Authentication Flow

```mermaid
flowchart TD
 A["User visits app"] --> B{"Authenticated?"}
 B -->|Yes| C["Load Dashboard"]
 B -->|No| D["Show Login Page"]
 D --> E["User enters credentials"]
 E --> F{"Valid?"}
 F -->|Yes| C
 F -->|No| G["Show error message"]
 G --> D

 C --> H["User clicks Logout"]
 H --> I["Clear session"]
 I --> D
```

### 3.5 Expense Tracking Flow

```mermaid
flowchart TD
 A["Navigate to Expenses"] --> B{"Action?"}
 B -->|Add| C["Fill expense form"]
 B -->|List| D["View expense table"]
 B -->|Filter| E["Apply filters<br/>(category, date, project)"]
 B -->|Import| F["Upload CSV / Connect Bank"]

 C --> G["Select category"]
 G --> H["Attach receipt? (optional)"]
 H --> I["Save expense"]
 I --> D

 D --> J{"Action?"}
 J -->|Edit| K["Open edit form"]
 J -->|Delete| L["Confirm & delete"]
 J -->|Export| M["Download CSV"]

 K --> I
 L --> D
 E --> D
```

### 3.6 Settings & Integrations Flow

```mermaid
flowchart TD
 A["Navigate to Settings"] --> B{"Tab?"}
 B -->|Profile| C["Edit name, email, avatar"]
 B -->|Business| D["Edit business info"]
 B -->|Notifications| E["Toggle email/push settings"]
 B -->|Integrations| F["Connect / Disconnect services"]
 B -->|Billing| G["View / Change plan"]

 C --> H["Save changes"]
 D --> H
 E --> H
 F --> I{"Connected?"}
 I -->|Yes| J["OAuth / Token flow"]
 I -->|No| K["Show disconnect option"]
 J --> L["Sync data"]
 L --> H
 K --> H
 G --> M["Open Stripe portal"]
 M --> H

 H --> A
```

### 3.7 Notification System Flow

```mermaid
flowchart TD
 A["Trigger Event"] --> B{"Event Type?"}
 B -->|Invoice Due| C["Check: due in 3 days?"]
 B -->|Payment Received| D["Update invoice status"]
 B -->|Budget Alert| E["Check: project over budget?"]
 B -->|Tax Estimate| F["Quarterly tax calculation"]

 C -->|Yes| G["Create notification"]
 D --> G
 E --> G
 F --> G

 G --> H["Queue notification"]
 H --> I["Send email (if enabled)"]
 H --> J["Show in-app badge"]
 I --> K["Mark as sent"]
 J --> K
```

---

## 4. Entry Points & Navigation Map

### Primary Navigation (Sidebar)

```
┌─────────────────────────────────────────┐
│ FreelanceFlow 👤 ▼ │
├─────────────────────────────────────────┤
│ 📊 Dashboard │
│ 📁 Projects │
│ 📄 Invoices │
│ 💸 Expenses │
│ 📈 Reports │
│ ⚙️ Settings │
├─────────────────────────────────────────┤
│ 💡 Upgrade to Pro │
└─────────────────────────────────────────┘
```

### Top Bar Actions

```
┌─────────────────────────────────────────────────────────┐
│ 🔍 Search... 🔔 (3) 👤 Profile │
└─────────────────────────────────────────────────────────┘
```

### Breadcrumb Context

```
Dashboard > Projects > Web Design for Acme Corp
```

### Quick Actions (Floating FAB)

```
┌──────────────┐
│ ➕ Quick Add │
│ ┌──────────┐│
│ │ New Invoice││
│ │ New Expense││
│ │ New Project││
│ │ Import CSV ││
│ └──────────┘│
└──────────────┘
```

---

## 5. Error & Edge-Case Flows

### Empty States

```
┌─────────────────────────────┐
│ 📭 No Invoices Yet │
│ │
│ You haven't created any │
│ invoices. Get started by │
│ clicking "New Invoice". │
│ │
│ [+ New Invoice] │
└─────────────────────────────┘
```

### Error Handling Pattern

```mermaid
flowchart TD
 A["User Action"] --> B{"API Call"}
 B -->|Success| C["Update UI"]
 B -->|Error 4xx| D["Show inline error<br/>(validation, not found)"]
 B -->|Error 5xx| E["Show toast:<br/>'Something went wrong'<br/>+ Retry button"]
 B -->|Network| F["Show offline banner<br/>+ Queue action"]
```

### Loading States

| Context | Pattern |
|---------|---------|
| Page load | Skeleton screens matching layout |
| Form submit | Button spinner + disable |
| Data table | Skeleton rows |
| Chart | Placeholder with shimmer |

---

## Appendix — Route Map

| Route | Component | Auth Required |
|-------|-----------|---------------|
| `/` | LandingPage | No |
| `/login` | LoginPage | No |
| `/signup` | SignupPage | No |
| `/onboarding` | OnboardingWizard | Yes |
| `/dashboard` | Dashboard | Yes |
| `/projects` | ProjectsList | Yes |
| `/projects/:id` | ProjectDetail | Yes |
| `/invoices` | InvoicesList | Yes |
| `/invoices/new` | InvoiceForm | Yes |
| `/invoices/:id` | InvoiceDetail | Yes |
| `/expenses` | ExpensesList | Yes |
| `/expenses/new` | ExpenseForm | Yes |
| `/reports` | ReportsPage | Yes |
| `/settings` | SettingsPage | Yes |
