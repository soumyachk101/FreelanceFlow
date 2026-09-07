import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
 "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
 {
 variants: {
 variant: {
 default:
 "bg-primary-600 text-white shadow-sm hover:bg-primary-700 active:bg-primary-800",
 destructive:
 "bg-red-600 text-white shadow-sm hover:bg-red-700 active:bg-red-800",
 outline:
 "border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 hover:text-gray-900 active:bg-gray-100",
 secondary:
 "bg-gray-100 text-gray-700 shadow-sm hover:bg-gray-200 active:bg-gray-300",
 ghost: "text-gray-700 hover:bg-gray-100 active:bg-gray-200",
 link: "text-primary-600 underline-offset-4 hover:underline",
 },
 size: {
 default: "h-10 px-4 py-2",
 sm: "h-8 rounded-md px-3 text-xs",
 lg: "h-11 rounded-lg px-6 text-base",
 icon: "h-10 w-10",
 "icon-sm": "h-8 w-8",
 },
 },
 defaultVariants: {
 variant: "default",
 size: "default",
 },
 }
);

interface ButtonProps
 extends React.ButtonHTMLAttributes<HTMLButtonElement>,
 VariantProps<typeof buttonVariants> {
 asChild?: boolean;
 loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
 ({ className, variant, size, asChild = false, loading, children, disabled, ...props }, ref) => {
 const Comp = asChild ? Slot : "button";
 return (
 <Comp
 className={cn(buttonVariants({ variant, size, className }))}
 ref={ref}
 disabled={disabled || loading}
 {...props}
 >
 {loading && (
 <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
 </svg>
 )}
 {children}
 </Comp>
 );
 }
);
Button.displayName = "Button";

export { Button, buttonVariants };
