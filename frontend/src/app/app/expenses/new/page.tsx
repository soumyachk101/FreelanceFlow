"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { Button } from "@/components/ui/button";

export default function NewExpensePage() {
 const router = useRouter();

 const handleSubmit = () => {
 router.push("/app/expenses");
 };

 return (
 <div>
 <PageHeader
 title="Add Expense"
 subtitle="Record a new business expense"
 actions={
 <Button variant="outline" onClick={() => router.back()}>
 Cancel
 </Button>
 }
 />

 <div className="max-w-2xl">
 <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
 <ExpenseForm open={true} onOpenChange={() => {}} categories={["supplies", "travel", "software", "meals", "equipment", "other"]} onSubmit={handleSubmit} />
 </div>
 </div>
 </div>
 );
}
