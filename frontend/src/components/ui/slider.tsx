import * as React from "react";

import { cn } from "@/lib/utils";

interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
 onValueChange?: (value: number[]) => void;
 value?: number[];
}

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(({ className, value, onValueChange, min = 0, max = 100, step = 1, ...props }, ref) => {
 const values = value ?? [Number(min)];
 const percentage = ((values[0] - Number(min)) / (Number(max) - Number(min))) * 100;

 return (
 <div className="relative flex w-full touch-none select-none items-center">
 <input
 type="range"
 ref={ref}
 value={values[0]}
 min={min}
 max={max}
 step={step}
 onChange={(e) => onValueChange?.([Number(e.target.value)])}
 className={cn(
 "h-2 w-full appearance-none rounded-lg bg-gray-200 dark:bg-gray-700",
 "focus:outline-none focus:ring-2 focus:ring-primary-500/20",
 className
 )}
 {...props}
 />
 <div className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-primary-600" style={{ width: `${percentage}%`, height: "8px", borderRadius: "9999px", marginRight: "-4px" }} />
 <div className="pointer-events-none absolute top-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-primary-600 bg-white shadow" style={{ left: `calc(${percentage}% - 8px)` }} />
 </div>
 );
});
Slider.displayName = "Slider";

export { Slider };
