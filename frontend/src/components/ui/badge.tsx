import * as React from "react";

import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
 variant?: "default" | "secondary" | "success" | "warning" | "danger" | "info";
}

const badgeVariants: Record<string, string> = {
 default: "border-transparent bg-primary-600 text-white",
 secondary: "border-transparent bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
 success: "border-transparent bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400",
 warning: "border-transparent bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400",
 danger: "border-transparent bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
 info: "border-transparent bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
};

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(({ className, variant = "default", ...props }, ref) => {
 return (
 <span
 ref={ref}
 className={cn(
 "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
 badgeVariants[variant],
 className
 )}
 {...props}
 />
 );
});
Badge.displayName = "Badge";

export { Badge };
