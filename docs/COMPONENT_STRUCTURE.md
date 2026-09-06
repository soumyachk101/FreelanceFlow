# FreelanceFlow — Component Structure & State Management

> Component tree, state architecture, and data flow
> Document version: 1.0

---

## Table of Contents

1. [Component Architecture Overview](#1-component-architecture-overview)
2. [Component Tree](#2-component-tree)
3. [State Management](#3-state-management)
4. [Data Flow & API Contracts](#4-data-flow--api-contracts)
5. [Authentication Context](#5-authentication-context)
6. [Routing Strategy](#6-routing-strategy)
7. [Folder Structure](#7-folder-structure)

---

## 1. Component Architecture Overview

FreelanceFlow uses a **feature-based component architecture** with a centralized state layer.

```
┌──────────────────────────────────────────────────────────┐
│ App Shell (Router + Layout) │
├──────────────────────────────────────────────────────────┤
│ AuthProvider │
│ ├─ Protected Routes │
│ └─ OnboardingGuard │
│ ├─ Layout Shell │
│ │ ├─ Sidebar │
│ │ ├─ TopBar │
│ │ └─ ToastProvider │
│ └─ Feature Pages │
│ ├─ Dashboard │
│ ├─ Projects │
│ ├─ Invoices │
│ ├─ Expenses │
│ ├─ Reports │
│ └─ Settings │
└──────────────────────────────────────────────────────────┘

State Layer:
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│ Auth Store │ │ UI Store │ │ Feature Stores │
│ (Zustand) │ │ (Zustand) │ │ (Zustand + RTK) │
│ └──────────┘ │ └──────────┘ │ └──────────┘
│ user │ │ sidebar │ │ invoices │
│ isAuthenticated │ │ modals │ │ projects │
│ session │ │ toasts │ │ expenses │
│ └──────────┘ │ │ │ reports │
│ │ │ │ │
└──────┬──────────┴──────┬──────────┴──────┬──────────┘
│ │ │
└──────▼──────────────────▼──────────────────▼──────────┘
┌──────────────────────────────────────────────────────────┐
│ Server State (TanStack Query) │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ │ invoices│ │ projects│ │ expenses│ │ reports │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
└──────────────────────────────────────────────────────────┘
```

---

## 2. Component Tree

### 2.1 Root Application

```
<App>
 <BrowserRouter>
 <QueryClientProvider client={queryClient}>
 <AuthProvider>
 <ToastProvider>
 <Routes>
 <Route path="/" element={<LandingPage />} />
 <Route path="/login" element={<LoginPage />} />
 <Route path="/signup" element={<SignupPage />} />
 <Route path="/onboarding" element={<ProtectedRoute><OnboardingWizard /></ProtectedRoute>} />
 <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
 <Route path="/dashboard" element={<Dashboard />} />
 <Route path="/projects" element={<ProjectsPage />} />
 <Route path="/projects/:id" element={<ProjectDetail />} />
 <Route path="/invoices" element={<InvoicesPage />} />
 <Route path="/invoices/new" element={<InvoiceForm />} />
 <Route path="/invoices/:id" element={<InvoiceDetail />} />
 <Route path="/expenses" element={<ExpensesPage />} />
 <Route path="/expenses/new" element={<ExpenseForm />} />
 <Route path="/reports" element={<ReportsPage />} />
 <Route path="/settings" element={<SettingsPage />} />
 </Route>
 </Routes>
 </ToastProvider>
 </AuthProvider>
 </QueryClientProvider>
 </BrowserRouter>
 </App>
```

### 2.2 App Layout Shell

```
<AppLayout>
 <div className="app-layout">
 <Sidebar>
 <SidebarLogo />
 <SidebarNav>
 <NavItem icon={<DashboardIcon />} label="Dashboard" to="/dashboard" />
 <NavItem icon={<FolderIcon />} label="Projects" to="/projects" />
 <NavItem icon={<FileTextIcon />} label="Invoices" to="/invoices" />
 <NavItem icon={<CurrencyIcon />} label="Expenses" to="/expenses" />
 <NavItem icon={<ChartIcon />} label="Reports" to="/reports" />
 <NavItem icon={<GearIcon />} label="Settings" to="/settings" />
 </SidebarNav>
 <SidebarFooter>
 <UpgradePrompt />
 <UserMenu />
 </SidebarFooter>
 </Sidebar>

 <main className="main-content">
 <TopBar>
 <TopBarSearch />
 <NotificationBell />
 <UserAvatar />
 </TopBar>

 <Outlet /> {/* Page content rendered here */}
 </main>
 </div>
 </AppLayout>
```

### 2.3 Dashboard Page

```
<Dashboard>
 <div className="page-container">
 <PageHeader title="Dashboard" subtitle="Welcome back, Alex" />

 {/* Stats Row */}
 <StatsGrid>
 <StatCard label="Total Revenue" value="$12,450" change="+12.5%" trend="up" />
 <StatCard label="Total Expenses" value="$3,200" change="+8.3%" trend="up" />
 <StatCard label="Outstanding Invoices" value="47" change="-3" trend="down" />
 <StatCard label="Active Clients" value="12" change="+2" trend="up" />
 </StatsGrid>

 {/* Main Content Grid */}
 <div className="dashboard-grid">
 {/* Revenue Chart */}
 <Card className="chart-card">
 <CardHeader title="Revenue vs Expenses" />
 <RevenueChart data={revenueData} />
 </Card>

 {/* Sidebar Column */}
 <div className="dashboard-sidebar">
 {/* Upcoming Invoices */}
 <Card>
 <CardHeader title="Upcoming Invoices" />
 <UpcomingInvoicesList invoices={upcomingInvoices} />
 </Card>

 {/* Tax Estimate */}
 <Card>
 <CardHeader title="Estimated Taxes" />
 <TaxEstimate amount={taxEstimate} />
 </Card>
 </div>
 </div>

 {/* Recent Activity */}
 <Card>
 <CardHeader title="Recent Activity" />
 <ActivityFeed activities={recentActivities} />
 </Card>
 </div>
 </Dashboard>
```

### 2.4 Invoices Page

```
<InvoicesPage>
 <PageHeader title="Invoices" action={<Button>+ New Invoice</Button>} />

 {/* Filters */}
 <InvoiceFilters>
 <SearchInput placeholder="Search invoices..." />
 <StatusFilter options={statusOptions} />
 <DateRangePicker />
 <ClientFilter />
 </InvoiceFilters>

 {/* Invoice Table */}
 <DataTable data={invoices} columns={invoiceColumns}>
 <Column header="#" accessor="id" />
 <Column header="Client" accessor="client.name" />
 <Column header="Project" accessor="project.name" />
 <Column header="Amount" accessor="amount" format="currency" />
 <Column header="Status" accessor="status" component={<InvoiceStatusBadge />} />
 <Column header="Due Date" accessor="dueDate" format="date" />
 <Column header="Actions" component={<RowActions />} />
 </DataTable>

 {/* Pagination */}
 <Pagination
 currentPage={page}
 totalPages={totalPages}
 onPageChange={setPage}
 />
 </InvoicesPage>

<InvoiceDetail id={id}>
 <div className="invoice-detail">
 <InvoiceHeader status={invoice.status} dueDate={invoice.dueDate} />

 <div className="invoice-addresses">
 <AddressBlock label="From" address={fromAddress} />
 <AddressBlock label="Bill To" address={toAddress} />
 </div>

 {/* Line Items */}
 <LineItemsTable items={invoice.items} />

 {/* Totals */}
 <InvoiceTotals subtotal={subtotal} tax={tax} total={total} />

 {/* Actions */}
 <InvoiceActions
 onSend={handleSend}
 onDownload={handleDownload}
 onMarkPaid={handleMarkPaid}
 />

 {/* Timeline */}
 <InvoiceTimeline events={timelineEvents} />
 </div>
 </InvoiceDetail>
```

### 2.5 Projects Page

```
<ProjectsPage>
 <PageHeader title="Projects" action={<Button>+ New Project</Button>} />

 <div className="projects-grid">
 {projects.map(project => (
 <ProjectCard
 key={project.id}
 id={project.id}
 name={project.name}
 client={project.client}
 budget={project.budget}
 progress={project.progress}
 invoiced={project.invoiced}
 status={project.status}
 />
 ))}
 </div>

 {/* Empty state if no projects */}
 {projects.length === 0 && (
 <EmptyState
 icon={<FolderIcon />}
 title="No projects yet"
 description="Create your first project to start tracking."
 action={<Button>Create Project</Button>}
 />
 )}
 </ProjectsPage>

<ProjectCard>
 <Link to={`/projects/${project.id}`}>
 <Card interactive>
 <CardHeader>
 <h3>{project.name}</h3>
 <Badge variant={project.status}>{project.status}</Badge>
 </CardHeader>
 <p className="client-name">{project.client.name}</p>

 {/* Progress bar */}
 <ProgressBar value={project.progress} />

 <div className="project-stats">
 <div>
 <span className="stat-label">Budget</span>
 <span className="stat-value">{formatCurrency(project.budget)}</span>
 </div>
 <div>
 <span className="stat-label">Invoiced</span>
 <span className="stat-value">{formatCurrency(project.invoiced)}</span>
 </div>
 </div>
 </Card>
 </Link>
 </ProjectCard>
```

### 2.6 Reports Page

```
<ReportsPage>
 <PageHeader title="Reports" />

 {/* Period Selector */}
 <div className="reports-controls">
 <PeriodSelector value={period} onChange={setPeriod} />
 <div className="export-buttons">
 <Button variant="secondary">Export CSV</Button>
 <Button variant="secondary">Export PDF</Button>
 </div>
 </div>

 {/* Summary Cards */}
 <StatsGrid>
 <StatCard label="Total Revenue" value="$45,230" />
 <StatCard label="Total Expenses" value="$12,400" />
 <StatCard label="Net Profit" value="$32,830" />
 <StatCard label="Estimated Taxes" value="$6,950" />
 </StatsGrid>

 {/* Charts Grid */}
 <div className="reports-grid">
 <Card>
 <CardHeader title="Revenue vs Expenses" />
 <LineChart data={revenueData} />
 </Card>

 <Card>
 <CardHeader title="Expense Breakdown" />
 <DoughnutChart data={expenseBreakdown} />
 </Card>
 </div>

 {/* Profitability Table */}
 <Card>
 <CardHeader title="Project Profitability" />
 <ProfitabilityTable data={projectProfitability} />
 </Card>
 </ReportsPage>
```

### 2.7 Shared Components

```
<Button>
 <button className={variantClasses}>
 {icon && <span className="btn-icon">{icon}</span>}
 <span>{children}</span>
 {loading && <Spinner />}
 </button>
 </Button>

<Card>
 <div className={cardClasses}>
 {header && <div className="card-header">{header}</div>}
 {children}
 {footer && <div className="card-footer">{footer}</div>}
 </div>
 </Card>

<DataTable>
 <div className="table-wrapper">
 <table>
 <thead>
 <tr>{columns.map(col => (
 <th key={col.accessor}>{col.header}</th>
 ))}</tr>
 </thead>
 <tbody>
 {data.map(row => (
 <tr key={row.id}>
 {columns.map(col => (
 <td key={col.accessor}>
 {col.component
 ? <col.component row={row} />
 : formatValue(row[col.accessor], col.format)
 }
 </td>
 ))}
 </tr>
))}
 </tbody>
 </table>
 </div>
 {pagination && <Pagination {...pagination} />}
 </DataTable>

<FormField>
 <div className="form-field">
 <Label htmlFor={id}>{label}</Label>
 {children}
 {error && <ErrorMessage message={error} />}
 {hint && <HintText message={hint} />}
 </div>
 </FormField>

<Modal>
 <div className="modal-overlay" onClick={onClose}>
 <div className="modal-content" onClick={e => e.stopPropagation()}>
 {header && <ModalHeader title={title} onClose={onClose} />}
 <div className="modal-body">{children}</div>
 {footer && <ModalFooter>{footer}</ModalFooter>}
 </div>
 </div>
 </Modal>

<Dropdown>
 <div className="dropdown" ref={dropdownRef}>
 <DropdownTrigger>{trigger}</DropdownTrigger>
 <DropdownMenu>
 {options.map(option => (
 <DropdownItem
 key={option.value}
 value={option.value}
 onClick={option.onClick}
 icon={option.icon}
 >
 {option.label}
 </DropdownItem>
 ))}
 </DropdownMenu>
 </div>
 </Dropdown>
```

---

## 3. State Management

### 3.1 Architecture Decision

```
┌─────────────────────────────────────────────┐
│ State Layer │
│ │
│ Client State (Zustand) │ Server State (TanStack Query) │
│ ─────────────────────────────────────────── │
│ • Auth session │ • Invoices list │
│ • UI state (sidebar, modals) │ • Projects data │
│ • Form drafts │ • Expenses │
│ • User preferences │ • Reports data │
│ • Draft invoices │ │
│ • Notification preferences │ │
└─────────────────────────────────────────────┘

Rationale:
- Server state = data from API, cache invalidation, background refetching
- Client state = UI state, auth, preferences, unsaved form data
```

### 3.2 Zustand Stores

#### Auth Store (`stores/authStore.ts`)

```typescript
interface AuthState {
 // State
 user: User | null;
 isAuthenticated: boolean;
 isLoading: boolean;
 error: string | null;

 // Actions
 login: (credentials: LoginInput) => Promise<void>;
 logout: () => void;
 signup: (data: SignupInput) => Promise<void>;
 updateProfile: (data: Partial<User>) => Promise<void>;
 clearError: () => void;
}
```

#### UI Store (`stores/uiStore.ts`)

```typescript
interface UIState {
 // Sidebar
 sidebarCollapsed: boolean;
 sidebarMobileOpen: boolean;

 // Modals
 activeModal: string | null;
 modalData: Record<string, unknown>;

 // Toasts
 toasts: Toast[];

 // Loading
 globalLoading: boolean;

 // Actions
 toggleSidebar: () => void;
 openModal: (name: string, data?: unknown) => void;
 closeModal: () => void;
 addToast: (toast: Omit<Toast, 'id'>) => void;
 removeToast: (id: string) => void;
 setGlobalLoading: (loading: boolean) => void;
}
```

#### Invoices Store (`stores/invoicesStore.ts`)

```typescript
interface InvoicesState {
 // Draft management
 draftInvoice: InvoiceDraft | null;
 lastDraftId: string | null;

 // Filters
 filterStatus: InvoiceStatus | 'all';
 filterClient: string | null;
 filterDateRange: { from: Date; to: Date } | null;

 // Actions
 setDraft: (draft: InvoiceDraft) => void;
 clearDraft: () => void;
 setFilter: (filters: Partial<InvoiceFilters>) => void;
 resetFilters: () => void;
}
```

#### Projects Store (`stores/projectsStore.ts`)

```typescript
interface ProjectsState {
 // Selection
 selectedProjectId: string | null;
 viewMode: 'grid' | 'list';

 // Filters
 filterStatus: ProjectStatus | 'all';
 filterClient: string | null;
 sortBy: 'name' | 'budget' | 'progress' | 'dueDate';
 sortOrder: 'asc' | 'desc';

 // Actions
 selectProject: (id: string | null) => void;
 setViewMode: (mode: 'grid' | 'list') => void;
 setSort: (sortBy: SortField, order: SortOrder) => void;
}
```

#### User Preferences Store (`stores/preferencesStore.ts`)

```typescript
interface PreferencesState {
 currency: string;
 locale: string;
 dateFormat: string;
 fiscalYearStart: number;
 notifications: {
 emailReminders: boolean;
 paymentAlerts: boolean;
 weeklyDigest: boolean;
 };
 theme: 'light' | 'dark' | 'system';

 // Actions
 setCurrency: (currency: string) => void;
 updateNotifications: (prefs: Partial<Notifications>) => void;
 setTheme: (theme: Theme) => void;
}
```

### 3.3 Server State (TanStack Query)

#### Invoice Queries

```typescript
// Queries
const useInvoices = (filters?: InvoiceFilters) => {
 return useQuery({
 queryKey: ['invoices', filters],
 queryFn: () => api.invoices.list(filters),
 staleTime: 30_000, // 30s
 });
};

const useInvoice = (id: string) => {
 return useQuery({
 queryKey: ['invoices', id],
 queryFn: () => api.invoices.get(id),
 enabled: !!id,
 });
};

const useInvoiceStats = () => {
 return useQuery({
 queryKey: ['invoices', 'stats'],
 queryFn: () => api.invoices.getStats(),
 });
};

// Mutations
const useCreateInvoice = () => {
 const queryClient = useQueryClient();
 return useMutation({
 mutationFn: (data: CreateInvoiceInput) => api.invoices.create(data),
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ['invoices'] });
 addToast({ type: 'success', message: 'Invoice created' });
 },
 onError: (error) => {
 addToast({ type: 'error', message: error.message });
 },
 });
};
```

#### Project Queries

```typescript
const useProjects = (filters?: ProjectFilters) => {
 return useQuery({
 queryKey: ['projects', filters],
 queryFn: () => api.projects.list(filters),
 });
};

const useProject = (id: string) => {
 return useQuery({
 queryKey: ['projects', id],
 queryFn: () => api.projects.get(id),
 enabled: !!id,
 });
};

const useProjectProfitability = (id: string) => {
 return useQuery({
 queryKey: ['projects', id, 'profitability'],
 queryFn: () => api.projects.getProfitability(id),
 enabled: !!id,
 });
};
```

#### Reports Queries

```typescript
const useRevenueReport = (period: ReportPeriod) => {
 return useQuery({
 queryKey: ['reports', 'revenue', period],
 queryFn: () => api.reports.revenue(period),
 });
};

const useExpenseBreakdown = (period: ReportPeriod) => {
 return useQuery({
 queryKey: ['reports', 'expenses', period],
 queryFn: () => api.reports.expenseBreakdown(period),
 });
};

const useTaxEstimate = (period: ReportPeriod) => {
 return useQuery({
 queryKey: ['reports', 'tax', period],
 queryFn: () => api.reports.taxEstimate(period),
 });
};
```

---

## 4. Data Flow & API Contracts

### 4.1 Request Flow

```
Component
 ↓ dispatch action / call hook
Zustand Action / TanStack Mutation
 ↓
API Client (axios/fetch wrapper)
 ↓
Auth Interceptor (attaches JWT)
 ↓
HTTP Request
 ↓
API Response
 ↓
Cache Update (TanStack Query)
 ↓
Store Update (Zustand, if needed)
 ↓
Re-render (React)
```

### 4.2 Optimistic Updates

```typescript
const useMarkInvoicePaid = () => {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: (id: string) => api.invoices.markPaid(id),

 // Optimistic update
 onMutate: async (id) => {
 await queryClient.cancelQueries({ queryKey: ['invoices'] });

 const previous = queryClient.getQueryData(['invoices']);

 queryClient.setQueryData(['invoices'], (old: Invoice[]) =>
 old.map(inv =>
 inv.id === id ? { ...inv, status: 'paid' } : inv
 )
 );

 return { previous };
 },

 // Rollback on error
 onError: (err, id, context) => {
 queryClient.setQueryData(['invoices'], context?.previous);
 },

 // Refetch after success
 onSettled: () => {
 queryClient.invalidateQueries({ queryKey: ['invoices'] });
 },
 });
};
```

### 4.3 API Resource Contracts

```typescript
// Invoice
interface Invoice {
 id: string;
 number: string;
 status: 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';
 clientId: string;
 client: Client;
 projectId: string | null;
 project: Project | null;
 items: InvoiceItem[];
 subtotal: number;
 taxRate: number;
 taxAmount: number;
 total: number;
 currency: string;
 dueDate: string;
 sentAt: string | null;
 paidAt: string | null;
 createdAt: string;
 updatedAt: string;
 timeline: InvoiceEvent[];
}

// Project
interface Project {
 id: string;
 name: string;
 clientId: string;
 client: Client;
 status: 'active' | 'on_hold' | 'completed' | 'archived';
 budget: number;
 hourlyRate: number | null;
 startDate: string;
 endDate: string | null;
 progress: number; // 0-100
 invoiced: number;
 expenses: number;
 description: string | null;
 tags: string[];
 createdAt: string;
 updatedAt: string;
}

// Expense
interface Expense {
 id: string;
 amount: number;
 currency: string;
 category: ExpenseCategory;
 description: string;
 date: string;
 projectId: string | null;
 receiptUrl: string | null;
 tags: string[];
 createdAt: string;
}

// Client
interface Client {
 id: string;
 name: string;
 email: string;
 company: string | null;
 phone: string | null;
 address: Address | null;
 createdAt: string;
}
```

---

## 5. Authentication Context

### Auth Flow

```
┌───────────────────────────────────────────────┐
│ App Start │
│ │
│ 1. Check localStorage for session token │
│ 2. If found → validate with API │
│ 3. If valid → set user in AuthProvider │
│ 4. If invalid → clear, redirect to /login │
│ │
│ Protected Routes: │
│ • Check isAuthenticated │
│ • If false → redirect to /login with return URL │
│ │
│ OnboardingGuard: │
│ • Check hasCompletedOnboarding flag │
│ • If false → redirect to /onboarding │
└───────────────────────────────────────────────┘
```

### Protected Route Component

```tsx
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
 const { isAuthenticated, isLoading } = useAuthStore();

 if (isLoading) {
 return <LoadingScreen />;
 }

 if (!isAuthenticated) {
 return <Navigate to="/login" replace />;
 }

 return <>{children}</>;
};
```

---

## 6. Routing Strategy

### Route Definitions

```typescript
// Public routes (no auth required)
const publicRoutes = [
 { path: '/', element: <LandingPage /> },
 { path: '/login', element: <LoginPage /> },
 { path: '/signup', element: <SignupPage /> },
 { path: '/forgot-password', element: <ForgotPasswordPage /> },
 { path: '/reset-password', element: <ResetPasswordPage /> },
];

// Protected routes (auth required)
const protectedRoutes = [
 { path: '/onboarding', element: <OnboardingWizard />, guard: 'onboarding' },
 { path: '/dashboard', element: <Dashboard /> },
 { path: '/projects', element: <ProjectsPage /> },
 { path: '/projects/:id', element: <ProjectDetail /> },
 { path: '/invoices', element: <InvoicesPage /> },
 { path: '/invoices/new', element: <InvoiceForm /> },
 { path: '/invoices/:id', element: <InvoiceDetail /> },
 { path: '/expenses', element: <ExpensesPage /> },
 { path: '/expenses/new', element: <ExpenseForm /> },
 { path: '/reports', element: <ReportsPage /> },
 { path: '/settings', element: <SettingsPage /> },
];
```

### Route Groups

```
/ (public)
 ├─ /
 ├─ /login
 ├─ /signup
 └─ /forgot-password

/app (protected, sidebar layout)
 ├─ /dashboard
 ├─ /projects
 ├─ /invoices
 ├─ /expenses
 ├─ /reports
 └─ /settings

/onboarding (protected, full-width layout)
 └─ /onboarding
```

---

## 7. Folder Structure

```
src/
├── app/
│ ├── layout.tsx # Root layout (HTML structure)
│ ├── page.tsx # Landing page
│ ├── providers.tsx # All providers (Query, Auth, Toast)
│ └── router.tsx # Route definitions
│
├── components/
│ ├── ui/ # Generic, reusable components
│ │ ├── Button/
│ │ │ ├── Button.tsx
│ │ │ ├── Button.test.tsx
│ │ │ └── index.ts
│ │ ├── Card/
│ │ ├── Input/
│ │ ├── Select/
│ │ ├── Modal/
│ │ ├── Dropdown/
│ │ ├── Toast/
│ │ ├── Table/
│ │ ├── Badge/
│ │ ├── Avatar/
│ │ ├── Spinner/
│ │ ├── EmptyState/
│ │ ├── ProgressBar/
│ │ └── ...
│ │
│ ├── layout/ # Layout components
│ │ ├── Sidebar/
│ │ ├── TopBar/
│ │ ├── AppShell/
│ │ └── Navigation/
│ │
│ └── charts/ # Chart components
│ ├── RevenueChart/
│ ├── ExpenseChart/
│ ├── ProfitChart/
│ └── ...
│
├── features/ # Feature-specific components
│ ├── dashboard/
│ │ ├── Dashboard.tsx
│ │ ├── StatsGrid.tsx
│ │ ├── StatCard.tsx
│ │ ├── RevenueChart.tsx
│ │ ├── UpcomingInvoices.tsx
│ │ └── ActivityFeed.tsx
│ │
│ ├── invoices/
│ │ ├── InvoicesPage.tsx
│ │ ├── InvoiceTable.tsx
│ │ ├── InvoiceForm.tsx
│ │ ├── InvoiceDetail.tsx
│ │ ├── InvoiceStatusBadge.tsx
│ │ └── InvoiceActions.tsx
│ │
│ ├── projects/
│ │ ├── ProjectsPage.tsx
│ │ ├── ProjectCard.tsx
│ │ ├── ProjectDetail.tsx
│ │ ├── ProjectForm.tsx
│ │ └── ProfitabilityTable.tsx
│ │
│ ├── expenses/
│ │ ├── ExpensesPage.tsx
│ │ ├── ExpenseForm.tsx
│ │ ├── ExpenseTable.tsx
│ │ └── ExpenseBreakdownChart.tsx
│ │
│ ├── reports/
│ │ ├── ReportsPage.tsx
│ │ ├── RevenueReport.tsx
│ │ ├── ExpenseReport.tsx
│ │ └── TaxEstimate.tsx
│ │
│ └── settings/
│ ├── SettingsPage.tsx
│ ├── ProfileSettings.tsx
│ ├── BusinessSettings.tsx
│ ├── NotificationSettings.tsx
│ └── IntegrationSettings.tsx
│
├── stores/ # Zustand stores
│ ├── authStore.ts
│ ├── uiStore.ts
│ ├── invoicesStore.ts
│ ├── projectsStore.ts
│ ├── expensesStore.ts
│ └── preferencesStore.ts
│
├── hooks/ # Custom hooks
│ ├── useAuth.ts
│ ├── useInvoices.ts
│ ├── useProjects.ts
│ ├── useExpenses.ts
│ ├── useReports.ts
│ ├── useLocalStorage.ts
│ └── useDebounce.ts
│
├── api/ # API client & types
│ ├── client.ts # Axios/fetch wrapper with interceptors
│ ├── auth.ts
│ ├── invoices.ts
│ ├── projects.ts
│ ├── expenses.ts
│ ├── reports.ts
│ └── types.ts # Shared TypeScript interfaces
│
├── lib/ # Utilities
│ ├── format.ts # Currency, date, number formatting
│ ├── validators.ts # Form validation schemas
│ ├── constants.ts # App constants
│ └── utils.ts # General utilities
│
├── styles/
│ ├── globals.css # Global styles, Tailwind imports
│ ├── tokens.css # Design tokens as CSS variables
│ └── animations.css # Keyframe animations
│
└── types/
├── auth.ts
├── invoice.ts
├── project.ts
├── expense.ts
├── report.ts
└── common.ts
```

---

## Appendix — State Ownership Rules

```
┌───────────────────────────────────────────────┐
│ Ownership │ Location │
├───────────────────────────────────────────────┤
│ Auth session │ Zustand (authStore) │
│ Current user │ Zustand (authStore) │
│ Sidebar state │ Zustand (uiStore) │
│ Modal open/close │ Zustand (uiStore) │
│ Toast queue │ Zustand (uiStore) │
│ Notification prefs │ Zustand (preferencesStore) │
│ │ │
│ Invoice list │ TanStack Query (server state) │
│ Invoice detail │ TanStack Query (server state) │
│ Project list │ TanStack Query (server state) │
│ Expense list │ TanStack Query (server state) │
│ Report data │ TanStack Query (server state) │
│ │ │
│ Draft invoice (unsaved) │ Zustand (invoicesStore) │
│ Form field values │ Component local state │
│ Filter selections │ Zustand (feature stores) │
│ View mode (grid/list) │ Zustand (feature stores) │
│ Sort preferences │ Zustand (feature stores) │
└───────────────────────────────────────────────┘
```
