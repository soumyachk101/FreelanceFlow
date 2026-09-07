import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
 icon?: ReactNode;
 title: string;
 description?: string;
 action?: ReactNode;
 className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
 return (
 <div className={cn("flex flex-col items-center justify-center py-12 text-center", className)}>
 {icon && (
 <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
 {icon}
 </div>
 )}
 <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
 {description && <p className="mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">{description}</p>}
 {action && <div className="mt-6">{action}</div>}
 </div>
 );
}
