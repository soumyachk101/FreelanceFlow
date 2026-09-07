"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { useUIStore } from "@/store/ui-store";

interface AppLayoutProps {
 children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
 const { sidebarCollapsed } = useUIStore();

 return (
 <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
 <Sidebar />
 <div
 className={cn(
 "flex flex-1 flex-col overflow-hidden transition-all duration-300",
 sidebarCollapsed ? "ml-[72px]" : "ml-[260px]"
 )}
 >
 <TopBar />
 <main className="flex-1 overflow-y-auto p-6">{children}</main>
 </div>
 </div>
 );
}
