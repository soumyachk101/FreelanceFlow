"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProjectDetail } from "@/components/projects/ProjectDetail";

interface TimeEntry {
 id: string;
 description: string;
 date: string;
 duration: number;
 billable: boolean;
}

interface Invoice {
 id: string;
 number: string;
 amount: number;
 status: string;
 dueDate: string;
}

const mockProject = {
 id: "1",
 name: "Website Redesign",
 client: "Acme Corp",
 description: "Complete redesign of the company website with modern UI/UX principles.",
 status: "active",
 budget: 15000,
 hourlyRate: 125,
 totalInvoiced: 8000,
 totalPaid: 5000,
 progress: 65,
 startDate: "2024-10-01",
 endDate: "2024-12-31",
};

const mockTimeEntries: TimeEntry[] = [
 { id: "1", description: "Homepage design mockup", date: "2024-12-10", duration: 4.5, billable: true },
 { id: "2", description: "Client review meeting", date: "2024-12-09", duration: 1.0, billable: true },
 { id: "3", description: "Implement responsive layout", date: "2024-12-09", duration: 6.0, billable: true },
 { id: "4", description: "Navigation component", date: "2024-12-08", duration: 3.5, billable: true },
 { id: "5", description: "Internal team sync", date: "2024-12-08", duration: 0.5, billable: false },
];

const mockInvoices: Invoice[] = [
 { id: "1", number: "INV-001", amount: 3500, status: "paid", dueDate: "2024-11-15" },
 { id: "2", number: "INV-002", amount: 2800, status: "sent", dueDate: "2024-12-20" },
 { id: "3", number: "INV-003", amount: 1700, status: "draft", dueDate: "2024-12-31" },
];

export default function ProjectDetailPage() {
 const params = useParams();
 const [project, setProject] = useState(mockProject);
 const [timeEntries, setTimeEntries] = useState(mockTimeEntries);
 const [invoices, setInvoices] = useState(mockInvoices);
 const [loading, setLoading] = useState(true);

 useEffect(() => {
 setLoading(true);
 setTimeout(() => setLoading(false), 500);
 }, [params.id]);

 if (loading) {
 return (
 <div className="space-y-6">
 <div className="h-8 w-64 rounded bg-gray-200 animate-pulse dark:bg-gray-700" />
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
 {[1, 2, 3, 4].map((i) => (
 <div key={i} className="h-24 rounded-xl bg-gray-100 animate-pulse dark:bg-gray-800" />
 ))}
 </div>
 <div className="h-96 rounded-xl bg-gray-100 animate-pulse dark:bg-gray-800" />
 </div>
 );
 }

 return (
 <ProjectDetail project={project} timeEntries={timeEntries} invoices={invoices} />
 );
}
