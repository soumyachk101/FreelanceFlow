"use client";

import { AppLayout } from "@/components/layout/AppLayout";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";

export default function AppLayoutWrapper({ children }: { children: React.ReactNode }) {
 return (
 <AppLayout>
 {children}
 </AppLayout>
 );
}
