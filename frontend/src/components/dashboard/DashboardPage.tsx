"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DollarSign, TrendingUp, Receipt, FileText, ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { UpcomingInvoices } from "@/components/dashboard/UpcomingInvoices";
import { TaxEstimate } from "@/components/dashboard/TaxEstimate";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { formatCurrency } from "@/lib/utils";

const revenueData = [
 { month: "Jan", revenue: 4500, expenses: 2800 },
 { month: "Feb", revenue: 5200, expenses: 3100 },
 { month: "Mar", revenue: 4800, expenses: 2600 },
 { month: "Apr", revenue: 6100, expenses: 3400 },
 { month: "May", revenue: 5700, expenses: 2900 },
 { month: "Jun", revenue: 7200, expenses: 3800 },
 { month: "Jul", revenue: 6800, expenses: 3200 },
 { month: "Aug", revenue: 7500, expenses: 3500 },
 { month: "Sep", revenue: 8100, expenses: 3900 },
 { month: "Oct", revenue: 7800, expenses: 3700 },
 { month: "Nov", revenue: 8500, expenses: 4100 },
 { month: "Dec", revenue: 9200, expenses: 4500 },
];

const upcomingInvoices = [
 { id: "1", client: "Acme Corp", amount: 3500, dueDate: "2024-12-15", status: "sent" },
 { id: "2", client: "Globex Inc", amount: 2800, dueDate: "2024-12-18", status: "sent" },
 { id: "3", client: "Initech", amount: 1500, dueDate: "2024-12-20", status: "draft" },
 { id: "4", client: "Umbrella Corp", amount: 4200, dueDate: "2024-12-22", status: "sent" },
 { id: "5", client: "Stark Industries", amount: 8900, dueDate: "2024-12-25", status: "overdue" },
];

const activities = [
 { id: "1", type: "invoice_created" as const, title: "Invoice #INV-001 created", description: "Acme Corp - $3,500", timestamp: "2024-12-10T10:00:00Z" },
 { id: "2", type: "payment_received" as const, title: "Payment received", description: "Globex Inc paid invoice #INV-008", timestamp: "2024-12-09T14:30:00Z", amount: 2800 },
 { id: "3", type: "expense_added" as const, title: "Expense recorded", description: "Software subscriptions - $120", timestamp: "2024-12-09T09:15:00Z", amount: 120 },
 { id: "4", type: "project_updated" as const, title: "Project updated", description: "Website Redesign marked as active", timestamp: "2024-12-08T16:00:00Z" },
 { id: "5", type: "client_added" as const, title: "New client added", description: "Stark Industries", timestamp: "2024-12-08T11:00:00Z" },
];

export default function DashboardPage() {
 const [loading, setLoading] = useState(true);
 const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0);
 const totalExpenses = revenueData.reduce((sum, d) => sum + d.expenses, 0);
 const pendingAmount = upcomingInvoices.reduce((sum, i) => sum + i.amount, 0);

 useEffect(() => {
 const timer = setTimeout(() => setLoading(false), 1000);
 return () => clearTimeout(timer);
 }, []);

 if (loading) {
 return (
 <div>
 <PageHeader title="Dashboard" subtitle="Welcome back! Here is your business overview." />
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
 {[1, 2, 3, 4].map((i) => (
 <div key={i} className="h-32 rounded-xl bg-gray-100 animate-pulse dark:bg-gray-800" />
 ))}
 </div>
 </div>
 );
 }

 return (
 <div>
 <PageHeader title="Dashboard" subtitle="Welcome back! Here is your business overview." />

 {/* Stat Cards */}
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
 <StatCard
 label="Total Revenue"
 value={formatCurrency(totalRevenue)}
 change={12.5}
 trend="up"
 changeLabel="vs last year"
 icon={<DollarSign className="h-5 w-5" />}
 />
 <StatCard
 label="Total Expenses"
 value={formatCurrency(totalExpenses)}
 change={5.2}
 trend="up"
 changeLabel="vs last year"
 icon={<Receipt className="h-5 w-5" />}
 />
 <StatCard
 label="Net Profit"
 value={formatCurrency(totalRevenue - totalExpenses)}
 change={18.3}
 trend="up"
 changeLabel="vs last year"
 icon={<TrendingUp className="h-5 w-5" />}
 />
 <StatCard
 label="Pending Invoices"
 value={formatCurrency(pendingAmount)}
 change={8.7}
 trend="down"
 changeLabel="vs last month"
 icon={<FileText className="h-5 w-5" />}
 />
 </div>

 {/* Charts & Lists */}
 <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mb-6">
 <div className="lg:col-span-2">
 <RevenueChart data={revenueData} />
 </div>
 <div>
 <TaxEstimate estimatedTax={(totalRevenue - totalExpenses) * 0.25} effectiveRate={25} />
 </div>
 </div>

 <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
 <div className="lg:col-span-2">
 <UpcomingInvoices invoices={upcomingInvoices} />
 </div>
 <div>
 <ActivityFeed activities={activities} />
 </div>
 </div>
 </div>
 );
}
