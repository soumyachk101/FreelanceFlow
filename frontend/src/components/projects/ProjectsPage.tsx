"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProjectsStore } from "@/store/projects-store";

interface Project {
 id: string;
 name: string;
 client: string;
 budget?: number;
 invoicedAmount: number;
 progress: number;
 status: "active" | "completed" | "on_hold" | "cancelled";
 startDate?: string;
 endDate?: string;
}

export default function ProjectsPage() {
 const router = useRouter();
 const { filters, setFilters } = useProjectsStore();
 const [projects, setProjects] = useState<Project[]>([]);
 const [loading, setLoading] = useState(true);

 useEffect(() => {
 setLoading(true);
 // Simulate loading
 setTimeout(() => {
 setProjects([
 { id: "1", name: "Website Redesign", client: "Acme Corp", budget: 15000, invoicedAmount: 8000, progress: 65, status: "active", startDate: "2024-10-01", endDate: "2024-12-31" },
 { id: "2", name: "Mobile App Development", client: "Globex Inc", budget: 45000, invoicedAmount: 20000, progress: 30, status: "active", startDate: "2024-11-01", endDate: "2025-03-31" },
 { id: "3", name: "E-commerce Platform", client: "Initech", budget: 25000, invoicedAmount: 25000, progress: 100, status: "completed", startDate: "2024-06-01", endDate: "2024-09-30" },
 { id: "4", name: "Brand Identity", client: "Umbrella Corp", budget: 5000, invoicedAmount: 0, progress: 0, status: "on_hold", startDate: "2024-12-01" },
 { id: "5", name: "Analytics Dashboard", client: "Stark Industries", budget: 12000, invoicedAmount: 4000, progress: 40, status: "active", startDate: "2024-11-15", endDate: "2025-01-15" },
 ]);
 setLoading(false);
 }, 500);
 }, []);

 const filtered = projects.filter((p) => {
 if (filters.search && !p.name.toLowerCase().includes(filters.search.toLowerCase()) && !p.client.toLowerCase().includes(filters.search.toLowerCase())) return false;
 if (filters.status !== "all" && p.status !== filters.status) return false;
 return true;
 });

 return (
 <div>
 <PageHeader
 title="Projects"
 subtitle="Manage your projects and track progress"
 actions={
 <Button onClick={() => router.push("/projects/new")}>
 + New Project
 </Button>
 }
 />

 <div className="mb-6 space-y-4">
 <div className="flex flex-col sm:flex-row gap-4">
 <div className="flex-1 max-w-md">
 <Input
 placeholder="Search projects..."
 value={filters.search}
 onChange={(e) => setFilters({ search: e.target.value })}
 />
 </div>
 <select
 value={filters.status}
 onChange={(e) => setFilters({ status: e.target.value as "active" | "completed" | "on_hold" | "cancelled" | "all" })}
 className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
 >
 <option value="all">All Status</option>
 <option value="active">Active</option>
 <option value="completed">Completed</option>
 <option value="on_hold">On Hold</option>
 <option value="cancelled">Cancelled</option>
 </select>
 </div>
 </div>

 <ProjectGrid projects={filtered} loading={loading} onCreate={() => {}} />
 </div>
 );
}
