import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
 size?: "sm" | "md" | "lg" | "xl";
 label?: string;
 className?: string;
}

const sizeMap = {
 sm: "h-4 w-4",
 md: "h-6 w-6",
 lg: "h-8 w-8",
 xl: "h-12 w-12",
};

export function LoadingSpinner({ size = "md", label, className }: LoadingSpinnerProps) {
 return (
 <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
 <Loader2 className={cn("animate-spin text-primary-600", sizeMap[size])} />
 {label && <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>}
 </div>
 );
}

export function FullPageSpinner({ label = "Loading..." }: { label?: string }) {
 return (
 <div className="flex h-full w-full items-center justify-center">
 <LoadingSpinner size="xl" label={label} />
 </div>
 );
}
