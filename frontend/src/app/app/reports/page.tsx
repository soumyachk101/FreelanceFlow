"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { PeriodSelector } from "@/components/reports/PeriodSelector";
import { RevenueChart } from "@/components/reports/RevenueChart";
import { ExpenseBreakdown } from "@/components/reports/ExpenseBreakdown";
import { ProfitabilityTable } from "@/components/reports/ProfitabilityTable";
import { ExportButtons } from "@/components/reports/ExportButtons";
import { formatCurrency } from "@/lib/utils";

export default function ReportsPage() {
 const [period, setPeriod] = useState<"month" | "quarter" | "year">("month");
 const [dateFrom, setDateFrom] = useState("2024-01-01");
 const [dateTo, setDateTo] = useState("2024-12-31");
 const router = useRouter();

 const revenueData = [
 { month: "Jan", revenue: 4500, expenses: 2800, profit: 1700 },
 { month: "Feb", revenue: 5200, expenses: 3100, profit: 2100 },
 { month: "Mar", revenue: 4800, expenses: 2600, profit: 2200 },
 { month: "Apr", revenue: 6100, expenses: 3400, profit: 2700 },
 { month: "May", revenue: 5700, expenses: 2900, profit: 2800 },
 { month: "Jun", revenue: 7200, expenses: 3800, profit: 3400 },
 { month: "Jul", revenue: 6800, expenses: 3200, profit: 3600 },
 { month: "Aug", revenue: 7500, expenses: 3500, profit: 4000 },
 { month: "Sep", revenue: 8100, expenses: 3900, profit: 4200 },
 { month: "Oct", revenue: 7800, expenses: 3700, profit: 4100 },
 { month: "Nov", revenue: 8500, expenses: 4100, profit: 4400 },
 { month: "Dec", revenue: 9200, expenses: 4500, profit: 4700 },
 ];

 const expenseBreakdown = [
 { category: "Software & Tools", amount: 1250, percentage: 28.3, color: "#6366F1" },
 { category: "Travel", amount: 890, percentage: 20.1, color: "#EF4444" },
 { category: "Equipment", amount: 2100, percentage: 47.5, color: "#10B981" },
 { category: "Meals & Entertainment", amount: 340, percentage: 7.7, color: "#F59E0B" },
 { category: "Supplies", amount: 180, percentage: 4.1, color: "#8B5CF6" },
 ];

 const profitabilityData = [
 { name: "Website Redesign", revenue: 15000, expenses: 8500, profit: 6500, margin: 43.3 },
 { name: "Mobile App", revenue: 28000, expenses: 20000, profit: 8000, margin: 28.6 },
 { name: "E-commerce", revenue: 18000, expenses: 12000, profit: 6000, margin: 33.3 },
 { name: "Brand Identity", revenue: 5000, expenses: 800, profit: 4200, margin: 84.0 },
 ];

 const exportData = revenueData.map((d) => ({
 month: d.month,
 revenue: formatCurrency(d.revenue),
 expenses: formatCurrency(d.expenses),
 profit: formatCurrency(d.profit),
 }));

 return (
 <div>
 <PageHeader
 title="Reports"
 subtitle="Analyze your business performance"
 actions={
 <ExportButtons data={exportData} filename="financial-report.csv" />
 }
 />

 <div className="space-y-6">
 <PeriodSelector period={period} onPeriodChange={setPeriod} dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={setDateFrom} onDateToChange={setDateTo} />

 <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
 <RevenueChart data={revenueData} />
 <ExpenseBreakdown data={expenseBreakdown} total={4760} />
 </div>

 <ProfitabilityTable data={profitabilityData} />
 </div>
 </div>
 );
}
