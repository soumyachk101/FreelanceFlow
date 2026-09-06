# FreelanceFlow — UI/UX Design System

> Design tokens, page layouts, and interaction guidelines
> Document version: 1.0

---

## Table of Contents

1. [Design Principles](#1-design-principles)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Spacing & Layout](#4-spacing--layout)
5. [Shadows, Radius & Borders](#5-shadows-radius--borders)
6. [Iconography](#6-iconography)
7. [Motion & Transitions](#7-motion--transitions)
8. [Accessibility Guidelines](#8-accessibility-guidelines)
9. [Page Layouts](#9-page-layouts)
10. [Component Styles](#10-component-styles)
11. [Responsive Breakpoints](#11-responsive-breakpoints)

---

## 1. Design Principles

1. **Clarity first** — freelancers work in high-noise environments. Information should be scannable, not overwhelming.
2. **Action-oriented** — every screen should have a clear primary action.
3. **Trustworthy** — financial data demands precision. Use monospace for amounts, consistent formatting.
4. **Calm, not clinical** — the app feels supportive, not sterile. Warm neutrals balance the indigo primary.
5. **Progressive disclosure** — show essentials first, details on demand.

---

## 2. Color System

### Primary Palette — Indigo

```
Primary: #6366F1 (indigo-500)
Hover: #4F46E5 (indigo-600)
Active: #4338CA (indigo-700)
Light: #EEF2FF (indigo-50)
Surface: #C7D2FE (indigo-200)
```

### Semantic Colors

```
Success: #10B981 (emerald-500)
Warning: #F59E0B (amber-500)
Danger: #EF4444 (red-500)
Info: #3B82F6 (blue-500)
```

### Neutral Scale

```
50: #F9FAFB (backgrounds)
100: #F3F4F6 (subtle surfaces)
200: #E5E7EB (borders, dividers)
300: #D1D5DB (disabled borders)
400: #9CA3AF (placeholder text)
500: #6B7280 (secondary text)
600: #4B5563 (body text)
700: #374151 (headings)
800: #1F2937 (elevated text)
900: #111827 (highest contrast)
```

### Surface Colors

```
White: #FFFFFF
Surface Base: #F9FAFB
Surface Card: #FFFFFF
Sidebar BG: #1E1E2E (dark)
Sidebar Text: #E2E8F0
```

### Dark Mode Palette

```
Bg Primary: #0F172A
Bg Secondary: #1E293B
Bg Card: #1E293B
Border: #334155
Text Primary: #F1F5F9
Text Muted: #94A3B8
```

---

## 3. Typography

### Font Family

```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Monospace for financial data */
font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
```

### Type Scale

| Token | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| `text-xs` | 12px | 400 | 18px | Captions, labels, timestamps |
| `text-sm` | 14px | 400 | 20px | Body text, sidebar items |
| `text-base` | 16px | 400 | 24px | Default body, form inputs |
| `text-lg` | 18px | 500 | 28px | Section headings |
| `text-xl` | 20px | 600 | 28px | Card titles |
| `text-2xl` | 24px | 700 | 32px | Page headings |
| `text-3xl` | 30px | 700 | 36px | Dashboard hero numbers |
| `text-4xl` | 36px | 800 | 40px | Empty states |

### Font Weights

| Weight | Value | Usage |
|--------|-------|-------|
| Regular | 400 | Body text, descriptions |
| Medium | 500 | Emphasised body, buttons |
| Semibold | 600 | Subheadings, card titles |
| Bold | 700 | Page headings, labels |
| Extrabold | 800 | Hero numbers, emphasis |

### Financial Data Rules

- All monetary amounts use `JetBrains Mono`
- Format: `$1,234.56` (comma thousands, dot decimal)
- Negative values: red, prefixed with minus
- Zero values: dimmed, show as `$0.00`
- Percentages: one decimal place, trailing `%` symbol

---

## 4. Spacing & Layout

### Base Unit

```
1 unit = 4px
```

### Spacing Scale

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Icon padding, tight gaps |
| `space-2` | 8px | Element padding, inline gaps |
| `space-3` | 12px | Form field gaps |
| `space-4` | 16px | Card padding, list gaps |
| `space-5` | 20px | Section spacing |
| `space-6` | 24px | Page margins, large gaps |
| `space-8` | 32px | Between sections |
| `space-10` | 40px | Page edge margins |
| `space-12` | 48px | Dashboard grid gaps |
| `space-16` | 64px | Hero section spacing |

### Layout Grid

```
Desktop: 12-column grid, 24px gutters
Tablet: 8-column grid, 20px gutters
Mobile: 4-column grid, 16px gutters

Max content width: 1280px
Sidebar width: 260px (collapsed: 72px)
Top bar height: 64px
```

### Container Pattern

```css
.page-container {
 max-width: 1280px;
 margin: 0 auto;
 padding: 0 24px;
}

.sidebar-layout {
 display: grid;
 grid-template-columns: 260px 1fr;
 min-height: 100vh;
}

.content-area {
 margin-left: 260px;
 padding-top: 64px; /* top bar offset */
 min-height: 100vh;
}
```

---

## 5. Shadows, Radius & Borders

### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `radius-sm` | 6px | Small buttons, tags |
| `radius-md` | 8px | Cards, inputs, modals |
| `radius-lg` | 12px | Dropdowns, popovers |
| `radius-xl` | 16px | Hero sections, large cards |
| `radius-full` | 9999px | Pills, avatars, badges |

### Shadows

```css
/* Subtle elevation */
shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05);
shadow-xl: 0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04);
shadow-card: 0 0 0 1px rgba(0,0,0,0.05), 0 2px 8px rgba(0,0,0,0.04);
```

### Borders

```css
Default border: 1px solid #E5E7EB
Subtle border: 1px solid #F3F4F6
Focused border: 2px solid #6366F1
Error border: 1px solid #EF4444
```

---

## 6. Iconography

### Icon System

```
Library: Phosphor Icons (24px grid, 1.5px stroke)
Style: Rounded, friendly, consistent weight
Sizes: 16px (inline), 20px (buttons), 24px (nav)
```

### Icon Usage Rules

- Navigation icons: 24px, indigo-500 active, gray-400 inactive
- Action buttons: 20px, indigo-600
- Status indicators: 16px, semantic color
- Form labels: 16px, paired with text label
- Always use icons with text labels for navigation

### Icon Naming Convention

```
<entity>-<action>
e.g. invoice-send, project-add, expense-delete
```

---

## 7. Motion & Transitions

### Timing Functions

```
Standard: cubic-bezier(0.4, 0, 0.2, 1) (200-300ms)
Decelerate: cubic-bezier(0, 0, 0.2, 1) (entrance)
Accelerate: cubic-bezier(0.4, 0, 1, 1) (exit)
Spring: cubic-bezier(0.34, 1.56, 0.64, 1) (overshoot)
```

### Duration Scale

| Token | Value | Usage |
|-------|-------|-------|
| `duration-fast` | 150ms | Hover states, micro-interactions |
| `duration-normal` | 200ms | Button presses, toggles |
| `duration-slow` | 300ms | Drawer open, modal enter |
| `duration-slower` | 400ms | Page transitions |
| `duration-spring` | 350ms | FAB expand, accordion |

### Animation Patterns

```
Hover lift: transform: translateY(-2px); shadow-md
Button press: transform: scale(0.97); duration-fast
Card entrance: fadeInUp; duration-slower; stagger: 50ms
Page transition: fadeIn; duration-slower
Toast enter: slideInRight; duration-normal
Modal: fadeIn + scale(0.95→1); duration-slow
```

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
 *, *::before, *::after {
 animation-duration: 0.01ms !important;
 transition-duration: 0.01ms !important;
 }
}
```

---

## 8. Accessibility Guidelines

### Color Contrast

| Element | Minimum Ratio |
|---------|---------------|
| Body text | 4.5:1 |
| Large text (18px+) | 3:1 |
| UI components | 3:1 |
| Focus indicators | 3:1 against background |

### Keyboard Navigation

- All interactive elements reachable via `Tab`
- `Enter` / `Space` activates buttons
- `Escape` closes modals, dropdowns, drawers
- Arrow keys navigate within menus and lists
- Focus trap in modals

### Screen Reader Support

- All images have `alt` text
- Icon-only buttons have `aria-label`
- Live regions for dynamic updates (toasts, notifications)
- Semantic HTML: `<nav>`, `<main>`, `<aside>`, `<header>`
- Form fields have associated `<label>`
- Error messages linked via `aria-describedby`

### Focus Management

```
Focus visible style:
 outline: 2px solid #6366F1;
 outline-offset: 2px;
 border-radius: 4px;

Skip links:
 "Skip to main content" — first focusable element
```

---

## 9. Page Layouts

### 9.1 Dashboard Layout

```
┌─────────────────────────────────────────────────────────┐
│ 🔒 Lock │ 🔍 Search... 🔔 (3) 👤 Alex ▼ │ 64px
├────────┬────────────────────────────────────────────────┤
│ │ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ │
│ 📊 Dash│ │$12.4k│ │$3.2k │ │ 47 │ │ 12 │ │
│ 📁 Proj│ │Income│ │Expens│ │Invoices│ │Clients│ │ Stats Row
│ 📄 Invo│ └──────┘ └──────┘ └──────┘ └──────┘ │
│ 💸 Expe│ ┌──────────────────┐ ┌──────────────┐ │
│ 📈 Repo│ │ Income Chart │ │ Upcoming │ │
│ ⚙️ Sett│ │ (bar/line) │ │ Invoices │ │
│ │ │ │ │ - Inv #104 │ │
│ │ └──────────────────┘ │ - Inv #103 │ │
│ │ ┌──────────────────┐ │ - Inv #102 │ │
│ │ │ Recent Activity │ └──────────────┘ │
│ │ │ - Payment rec.. │ ┌──────────────┐ │
│ │ │ - Invoice sent. │ │ Tax Estimate │ │
│ │ └──────────────────┘ │ ~$1,840 │ │
│ │ └──────────────┘ │
└────────┴────────────────────────────────────────────────┘
```

### 9.2 Projects List Layout

```
┌─────────────────────────────────────────────────────────┐
│ Projects [+ New Project]│
├─────────────────────────────────────────────────────────┤
│ 🔍 Search projects... [Filter ▼] [Sort ▼] │
├─────────────────────────────────────────────────────────┤
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ │
│ │ Web Design │ │Mobile App │ │SEO Audit │ │
│ │ Acme Corp │ │Beta Co │ │Gamma Inc │ ... More│
│ │ $8,500 │ │ $12,000 │ │ $2,400 │ │
│ │ 75% done │ │ 30% done │ │ Complete │ │
│ │ $6,375 inv │ │ $3,600 inv │ │ $2,400 rec │ │
│ └────────────┘ └────────────┘ └────────────┘ │
├─────────────────────────────────────────────────────────┤
│ Showing 1-12 of 47 projects [1] [2] [3] │
└─────────────────────────────────────────────────────────┘
```

### 9.3 Invoice Detail Layout

```
┌─────────────────────────────────────────────────────────┐
│ ← Back Invoice #104 — Acme Corp [Edit] [Send]│
├─────────────────────────────────────────────────────────┤
│ Status: ● Sent (Due Sep 15, 2026) │
│ │
│ ┌─────────────────┐ ┌─────────────────┐ │
│ │ From: │ │ Bill To: │ │
│ │ Alex Freelance │ │ Acme Corp │ │
│ │ alex@email.com │ │ billing@acme.. │ │
│ └─────────────────┘ └─────────────────┘ │
│ │
│ ┌─────────────────────────────────────────────────┐ │
│ │ # Description Qty Rate Total │ │
│ │ 1 UI Design Phase 1 1 $4,000 $4,000 │ │
│ │ 2 Frontend Development 1 $3,500 $3,500 │ │
│ │ 3 API Integration 1 $1,500 $1,500 │ │
│ │ Subtotal: $9,000 │ │
│ │ Tax (10%): $900 │ │
│ │ Total: $9,900 │ │
│ └─────────────────────────────────────────────────┘ │
│ │
│ Timeline: │
│ Created → Sent → Viewed → (Awaiting Payment) │
└─────────────────────────────────────────────────────────┘
```

### 9.4 Reports Layout

```
┌─────────────────────────────────────────────────────────┐
│ Reports │
├─────────────────────────────────────────────────────────┤
│ Period: [This Year ▼] [Export CSV] [Export PDF] │
│ │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ │$45,230 │ │$12,400 │ │$32,830 │ │$6,950 │ │
│ │Total Rev │ │Total Exp │ │Net Profit│ │Tax Owed │ │
│ │▲ 12.5% │ │▲ 8.3% │ │▲ 18.2% │ │(est.) │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
│ │
│ ┌─────────────────────────────────────────────────┐ │
│ │ Revenue vs Expenses (line chart) │ │
│ │ ───────────────────────────────────────────── │ │
│ │ $10k ┤ ╱ │ │
│ │ │ ╱╱ │ │
│ │ $5k ┤ ╱─────╱────────────── │ │
│ │ │ ╱────╱ │ │
│ │ $0 ─┴────┴────┴────┴────┴────┴──── │ │
│ │ Jan Feb Mar Apr May Jun │ │
│ └─────────────────────────────────────────────────┘ │
│ │
│ ┌─────────────────────┐ ┌──────────────────────┐ │
│ │ Project Profitability│ │ Expense Breakdown │ │
│ │ ─────────────────── │ │ ─────────────────── │ │
│ │ Web Design $2,125 │ │ Software $3,200 │ │
│ │ Mobile App $8,400 │ │ Hardware $1,400 │ │
│ │ SEO Audit $400 │ │ Travel $2,800 │ │
│ │ Logo Design $1,800 │ │ Meals $1,600 │ │
│ │ ... │ │ ... │ │
│ └─────────────────────┘ └──────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### 9.5 Settings Layout

```
┌─────────────────────────────────────────────────────────┐
│ Settings │
├────────┬────────────────────────────────────────────────┤
│ Profile │ │
│ Business│ [Avatar] │
│ Notif.. │ First Name [Alex ] │
│ Integr..│ Last Name [Freelance ] │
│ Billing │ Email [alex@example.com ] │
│ │ │
│ │ Business Name [Alex Freelance Design ] │
│ │ Currency [USD ($) ▼] │
│ │ Tax ID [ ] │
│ │ │
│ │ [Save Changes] │
└────────┴────────────────────────────────────────────────┘
```

### 9.6 Empty States

```
┌─────────────────────────────┐
│ 📭 │
│ No invoices yet │
│ │
│ You haven't sent any │
│ invoices. Start by │
│ creating your first one. │
│ │
│ [+ Create Your First Invoice]│
└─────────────────────────────┘

Alternative: Onboarding checklist
┌─────────────────────────────┐
│ 🎯 Get Started │
│ │
│ ┌────────────────────────┐ │
│ │ ✅ Sign up │ │
│ │ ⬜ Add your first │ │
│ │ client │ │
│ │ ⬜ Create your first │ │
│ │ invoice │ │
│ │ ⬜ Connect a bank │ │
│ │ account │ │
│ │ ⬜ Set up notifications│ │
│ └────────────────────────┘ │
│ │
│ 3 of 5 completed │
└─────────────────────────────┘
```

---

## 10. Component Styles

### Buttons

```css
/* Primary */
.btn-primary {
 background: #6366F1;
 color: #FFFFFF;
 padding: 10px 20px;
 border-radius: 8px;
 font-weight: 500;
 font-size: 14px;
 transition: all 200ms;
}
.btn-primary:hover {
 background: #4F46E5;
 transform: translateY(-1px);
 box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

/* Secondary */
.btn-secondary {
 background: #FFFFFF;
 color: #4B5563;
 border: 1px solid #E5E7EB;
 padding: 10px 20px;
 border-radius: 8px;
}

/* Danger */
.btn-danger {
 background: #EF4444;
 color: #FFFFFF;
 padding: 10px 20px;
 border-radius: 8px;
}

/* Ghost */
.btn-ghost {
 background: transparent;
 color: #6B7280;
 padding: 8px 12px;
 border-radius: 6px;
}
.btn-ghost:hover {
 background: #F3F4F6;
 color: #374151;
}

/* Sizes */
.btn-sm { padding: 6px 14px; font-size: 13px; }
.btn-lg { padding: 14px 28px; font-size: 16px; }
```

### Form Inputs

```css
.input {
 width: 100%;
 padding: 10px 14px;
 border: 1px solid #E5E7EB;
 border-radius: 8px;
 font-size: 14px;
 transition: border-color 200ms, box-shadow 200ms;
 background: #FFFFFF;
}
.input:focus {
 outline: none;
 border-color: #6366F1;
 box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}
.input-error {
 border-color: #EF4444;
}
.input-error:focus {
 box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}
```

### Cards

```css
.card {
 background: #FFFFFF;
 border-radius: 12px;
 padding: 24px;
 box-shadow: 0 0 0 1px rgba(0,0,0,0.05), 0 2px 8px rgba(0,0,0,0.04);
 transition: box-shadow 200ms;
}
.card:hover {
 box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}
.card-interactive {
 cursor: pointer;
}
.card-interactive:hover {
 transform: translateY(-2px);
 box-shadow: 0 8px 24px rgba(0,0,0,0.08);
}
```

### Stat Cards (Dashboard)

```css
.stat-card {
 background: #FFFFFF;
 border-radius: 12px;
 padding: 20px 24px;
 box-shadow: 0 0 0 1px rgba(0,0,0,0.05);
}
.stat-label {
 font-size: 14px;
 color: #6B7280;
 margin-bottom: 8px;
}
.stat-value {
 font-family: 'JetBrains Mono', monospace;
 font-size: 24px;
 font-weight: 700;
 color: #111827;
}
.stat-change {
 font-size: 13px;
 margin-top: 8px;
}
.stat-change.positive { color: #10B981; }
.stat-change.negative { color: #EF4444; }
```

### Badges

```css
.badge {
 display: inline-flex;
 align-items: center;
 padding: 2px 10px;
 border-radius: 9999px;
 font-size: 12px;
 font-weight: 500;
}
.badge-paid { background: #D1FAE5; color: #065F46; }
.badge-sent { background: #DBEAFE; color: #1E40AF; }
.badge-overdue { background: #FEE2E2; color: #991B1B; }
.badge-draft { background: #F3F4F6; color: #4B5563; }
.badge-pending { background: #FEF3C7; color: #92400E; }
```

### Tables

```css
.data-table {
 width: 100%;
 border-collapse: collapse;
}
.data-table th {
 text-align: left;
 padding: 12px 16px;
 font-size: 12px;
 font-weight: 600;
 color: #6B7280;
 text-transform: uppercase;
 letter-spacing: 0.05em;
 border-bottom: 1px solid #E5E7EB;
}
.data-table td {
 padding: 14px 16px;
 font-size: 14px;
 color: #374151;
 border-bottom: 1px solid #F3F4F6;
}
.data-table tr:hover td {
 background: #F9FAFB;
}
.data-table .amount-cell {
 font-family: 'JetBrains Mono', monospace;
 text-align: right;
}
```

### Modals

```css
.modal-overlay {
 position: fixed;
 inset: 0;
 background: rgba(0, 0, 0, 0.5);
 display: flex;
 align-items: center;
 justify-content: center;
 z-index: 100;
 animation: fadeIn 200ms;
}
.modal-content {
 background: #FFFFFF;
 border-radius: 16px;
 padding: 24px;
 width: 100%;
 max-width: 560px;
 max-height: 90vh;
 overflow: auto;
 animation: scaleIn 250ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### Toasts

```css
.toast-container {
 position: fixed;
 top: 24px;
 right: 24px;
 z-index: 200;
 display: flex;
 flex-direction: column;
 gap: 8px;
}
.toast {
 background: #1F2937;
 color: #FFFFFF;
 padding: 12px 20px;
 border-radius: 10px;
 font-size: 14px;
 box-shadow: 0 10px 25px rgba(0,0,0,0.2);
 animation: slideInRight 300ms;
 max-width: 400px;
}
.toast.success { border-left: 4px solid #10B981; }
.toast.error { border-left: 4px solid #EF4444; }
.toast.info { border-left: 4px solid #3B82F6; }
.toast.warning { border-left: 4px solid #F59E0B; }
```

### Skeleton Loading

```css
.skeleton {
 background: linear-gradient(
 90deg,
 #F3F4F6 25%,
 #E5E7EB 50%,
 #F3F4F6 75%
 );
 background-size: 200% 100%;
 animation: shimmer 1.5s infinite;
 border-radius: 6px;
}

@keyframes shimmer {
 0% { background-position: 200% 0; }
 100% { background-position: -200% 0; }
}
```

---

## 11. Responsive Breakpoints

```
Mobile: 0 – 639px (single column, bottom nav)
Tablet: 640 – 1023px (collapsible sidebar, 2-col grid)
Desktop: 1024px+ (full sidebar, 3-4 col grid)
```

### Mobile Adaptations

| Element | Desktop | Mobile |
|---------|---------|--------|
| Sidebar | Fixed left, 260px | Bottom tab bar |
| Stat cards | 4 columns | 2 columns |
| Tables | Full table | Card rows |
| Charts | Full width | Full width |
| FAB | Bottom right | Bottom center |
| Top bar | Full | Hamburger menu |

### Tablet Adaptations

| Element | Desktop | Tablet |
|---------|---------|--------|
| Sidebar | Expanded | Collapsible (icon-only) |
| Stat cards | 4 columns | 2 columns |
| Content max-width | 1280px | Full bleed |

---

## Appendix — Quick Reference

### Button Variants

```
Primary → Indigo bg, white text → hover: darker indigo
Secondary → White bg, border → hover: light gray bg
Danger → Red bg, white text → hover: darker red
Ghost → Transparent bg → hover: gray bg
Link → Indigo text, no bg → hover: underline
```

### Status Colors

```
Paid → Emerald (#10B981)
Pending → Amber (#F59E0B)
Sent → Blue (#3B82F6)
Overdue → Red (#EF4444)
Draft → Gray (#6B7280)
Cancelled → Gray (#6B7280)
```

### Input Variants

```
Default → Gray border, white bg
Focus → Indigo border + ring
Error → Red border + ring + helper text
Disabled → Gray bg, gray text, no interaction
Success → Green border (after validation)
```
