import * as React from "react";

import { cn } from "@/lib/utils";

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
 value: string;
 onValueChange: (value: string) => void;
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(({ value, onValueChange, children, className, ...props }, ref) => {
 const contextValue = React.useMemo(() => ({ value, onValueChange }), [value, onValueChange]);
 return (
 <TabsContext.Provider value={contextValue}>
 <div ref={ref} className={cn("w-full", className)} {...props}>
 <TabsList>{children}</TabsList>
 </div>
 </TabsContext.Provider>
 );
});
Tabs.displayName = "Tabs";

const TabsContext = React.createContext<{ value: string; onValueChange: (value: string) => void }>({
 value: "",
 onValueChange: () => {},
});

const TabsList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
 ({ className, ...props }, ref) => (
 <div ref={ref} role="tablist" className={cn("inline-flex h-10 items-center justify-center rounded-lg bg-gray-100 p-1 dark:bg-gray-800", className)} {...props} />
 )
);
TabsList.displayName = "TabsList";

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
 value: string;
}

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(({ className, value, ...props }, ref) => {
 const { value: selectedValue, onValueChange } = React.useContext(TabsContext);
 const isActive = selectedValue === value;

 return (
 <button
 ref={ref}
 role="tab"
 aria-selected={isActive}
 data-state={isActive ? "active" : "inactive"}
 onClick={() => onValueChange(value)}
 className={cn(
 "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all",
 "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
 "disabled:pointer-events-none disabled:opacity-50",
 "data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm",
 "data-[state=inactive]:text-gray-500 hover:text-gray-700 dark:data-[state=inactive]:text-gray-400 dark:hover:text-gray-300",
 className
 )}
 {...props}
 />
 );
});
TabsTrigger.displayName = "TabsTrigger";

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
 value: string;
}

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(({ className, value, ...props }, ref) => {
 const { value: selectedValue } = React.useContext(TabsContext);
 if (selectedValue !== value) return null;

 return (
 <div ref={ref} role="tabpanel" className={cn("mt-4", className)} {...props} />
 );
});
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };
