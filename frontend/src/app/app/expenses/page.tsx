"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ExpenseSummary } from "@/components/expenses/ExpenseSummary";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Expense {
 id: string;
 category: string;
 amount: number;
 currency: string;
 date: string;
 description: string;
 project?: string;
}

export default function ExpensesPage() {
 const [expenses, setExpenses] = useState<Expense[]>([]);
 const [loading, setLoading] = useState(true);
 const [summaryData, setSummaryData] = useState<{ category: string; amount: number; percentage: number; color: string }[]>([]);

 useEffect(() => {
 setLoading(true);
 setTimeout(() => {
 setExpenses([
 { id: "1", category: "software", amount: 120, currency: "USD", date: "2024-12-01", description: "Figma Pro subscription", project: "Website Redesign" },
 { id: "2", category: "software", amount: 79, currency: "USD", date: "2024-12-05", description: "GitHub Copilot", project: undefined },
 { id: "3", category: "travel", amount: 450, currency: "USD", date: "2024-12-08", description: "Flight to client meeting" },
 { id: "4", category: "supplies", amount: 89, currency: "USD", date: "2024-12-09", description: "Office supplies" },
 { id: "5", category: "meals", amount: 65, currency: "USD", date: "2024-12-10", description: "Client lunch meeting", project: "Website Redesign" },
 { id: "6", category: "equipment", amount: 1200, currency: "USD", date: "2024-11-20", description: "New monitor" },
 ]);
 setSummaryData([
 { category: "Software", amount: 199, percentage: 13.2, color: "#6366F1" },
 { category: "Travel", amount: 450, percentage: 29.8, color: "#EF4444" },
 { category: "Meals", amount: 65, percentage: 4.3, color: "#F59E0B" },
 { category: "Supplies", amount: 89, percentage: 5.9, color: "#10B981" },
 { category: "Equipment", amount: 1200, percentage: 79.5, color: "#8B5CF6" },
 { category: "Other", amount: 0, percentage: 0, color: "#EC4899" },
 ]);
 setLoading(false);
 }, 500);
 }, []);

 const handleDelete = (id: string) => {
 setExpenses(expenses.filter((e) => e.id !== id));
 };

 return (
 <div>
 <PageHeader
 title="Expenses"
 subtitle="Track and categorize your business expenses"
 actions={
 <Button onClick={() => {}}>
 + Add Expense
 </Button>
 }
 />

 <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
 <div className="lg:col-span-2">
 <ExpenseList expenses={expenses} loading={loading} onDelete={handleDelete} />
 </div>
 <div>
 <ExpenseSummary data={summaryData} total={2003} loading={loading} />
 </div>
 </div>
 </div>
 );
}
