"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
 title: string;
 subtitle?: string;
 actions?: ReactNode;
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
 return (
 <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
 <div>
 <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>
 {subtitle && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
 </div>
 {actions && <div className={cn("flex items-center gap-2")}>{actions}</div>}
 </div>
 );
}
