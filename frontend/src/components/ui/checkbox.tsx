import * as React from "react";

import { cn } from "@/lib/utils";

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
 onCheckedChange?: (checked: boolean) => void;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({ className, onCheckedChange, ...props }, ref) => {
 return (
 <label className={cn("relative flex items-center cursor-pointer", className)}>
 <input
 type="checkbox"
 ref={ref}
 className="peer sr-only"
 onChange={(e) => onCheckedChange?.(e.target.checked)}
 {...props}
 />
 <div className={cn(
 "h-5 w-5 shrink-0 rounded border border-gray-300 transition-colors",
 "peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-2",
 "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
 "peer-checked:border-primary-600 peer-checked:bg-primary-600",
 "dark:border-gray-600 dark:peer-checked:border-primary-500 dark:peer-checked:bg-primary-500"
 )}>
 <svg className="h-3.5 w-3.5 text-white opacity-0 peer-checked:opacity-100" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
 <path d="M11.5 4L5.5 10L2.5 7" />
 </svg>
 </div>
 </label>
 );
});
Checkbox.displayName = "Checkbox";

export { Checkbox };
