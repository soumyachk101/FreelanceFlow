import * as React from "react";

import { cn } from "@/lib/utils";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
 variant?: "default" | "destructive" | "success" | "warning";
}

const alertVariants: Record<string, string> = {
 default: "border-gray-200 bg-gray-50 text-gray-900 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-700",
 destructive: "border-red-200 bg-red-50 text-red-900 dark:bg-red-900/20 dark:text-red-100 dark:border-red-800",
 success: "border-green-200 bg-green-50 text-green-900 dark:bg-green-900/20 dark:text-green-100 dark:border-green-800",
 warning: "border-yellow-200 bg-yellow-50 text-yellow-900 dark:bg-yellow-900/20 dark:text-yellow-100 dark:border-yellow-800",
};

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(({ className, variant = "default", ...props }, ref) => {
 return (
 <div
 ref={ref}
 role="alert"
 className={cn("relative w-full rounded-lg border p-4", alertVariants[variant], className)}
 {...props}
 />
 );
});
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
 ({ className, ...props }, ref) => (
 <h5 ref={ref} className={cn("mb-1 font-medium leading-none tracking-tight", className)} {...props} />
 )
);
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
 ({ className, ...props }, ref) => (
 <div ref={ref} className={cn("text-sm [&_p]:leading-relaxed", className)} {...props} />
 )
);
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription };
