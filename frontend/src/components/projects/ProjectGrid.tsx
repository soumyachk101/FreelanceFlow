"use client";

import { Plus, FolderOpen, LayoutGrid, List } from "lucide-react";
import Link from "next/link";
import { ProjectCard } from "./ProjectCard";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/EmptyState";
import { useProjectsStore } from "@/store/projects-store";
import { cn } from "@/lib/utils";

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

interface ProjectGridProps {
 projects: Project[];
 loading?: boolean;
 onCreate?: () => void;
}

export function ProjectGrid({ projects, loading, onCreate }: ProjectGridProps) {
 const { viewMode, setViewMode } = useProjectsStore();

 if (loading) {
 return (
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
 {[1, 2, 3, 4, 5, 6].map((i) => (
 <div key={i} className="h-64 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
 ))}
 </div>
 );
 }

 return (
 <div>
 <div className="mb-4 flex items-center justify-between">
 <p className="text-sm text-gray-500 dark:text-gray-400">
 {projects.length} project{projects.length !== 1 ? "s" : ""}
 </p>
 <div className="flex items-center gap-2">
 <div className="flex items-center rounded-lg border border-gray-200 dark:border-gray-700">
 <Button
 variant="ghost"
 size="icon-sm"
 onClick={() => setViewMode("grid")}
 className={cn("rounded-r-none", viewMode === "grid" && "bg-gray-100 dark:bg-gray-700")}
 >
 <LayoutGrid className="h-4 w-4" />
 </Button>
 <Button
 variant="ghost"
 size="icon-sm"
 onClick={() => setViewMode("list")}
 className={cn("rounded-l-none", viewMode === "list" && "bg-gray-100 dark:bg-gray-700")}
 >
 <List className="h-4 w-4" />
 </Button>
 </div>
 <Button asChild>
 <Link href="/app/projects/new">
 <Plus className="h-4 w-4" />
 New Project
 </Link>
 </Button>
 </div>
 </div>

 {projects.length === 0 ? (
 <div className="rounded-xl border border-gray-200 bg-white p-12 dark:border-gray-700 dark:bg-gray-800">
 <EmptyState
 icon={<FolderOpen className="h-8 w-8 text-gray-400" />}
 title="No projects yet"
 description="Get started by creating your first project to track time, expenses, and invoicing."
 action={
 <Button onClick={onCreate}>
 <Plus className="h-4 w-4" />
 Create Project
 </Button>
 }
 />
 </div>
 ) : (
 <div className={cn(
 viewMode === "grid" ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"
 )}>
 {projects.map((project) => (
 <ProjectCard key={project.id} {...project} />
 ))}
 </div>
 )}
 </div>
 );
}
