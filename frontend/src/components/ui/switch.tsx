import * as React from "react";

import { cn } from "@/lib/utils";

interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
 onCheckedChange?: (checked: boolean) => void;
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(({ className, onCheckedChange, ...props }, ref) => {
 return (
 <label className={cn("relative inline-flex cursor-pointer items-center", className)}>
 <input
 type="checkbox"
 className="peer sr-only"
 ref={ref}
 onChange={(e) => onCheckedChange?.(e.target.checked)}
 {...props}
 />
 <div className="h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-primary-600 transition-colors dark:bg-gray-700 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-50" />
 <div className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
 </label>
 );
});
Switch.displayName = "Switch";

export { Switch };
