import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";

import { cn } from "@/lib/utils";
import { X } from "lucide-react";

const ToastProvider = ToastPrimitive.Provider;

type ToastType = "default" | "destructive" | "success" | "warning";

interface ToastProps extends React.ComponentPropsWithoutRef<typeof ToastPrimitive.Root> {
 variant?: ToastType;
 title: string;
 description?: string;
}

const toastVariants: Record<ToastType, string> = {
 default: "border-gray-200 bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100",
 destructive: "border-red-200 bg-red-50 text-red-900 dark:bg-red-900/20 dark:text-red-100",
 success: "border-green-200 bg-green-50 text-green-900 dark:bg-green-900/20 dark:text-green-100",
 warning: "border-yellow-200 bg-yellow-50 text-yellow-900 dark:bg-yellow-900/20 dark:text-yellow-100",
};

const Toast = React.forwardRef<React.ComponentRef<typeof ToastPrimitive.Root>, ToastProps>(
 ({ className, variant = "default", title, description, ...props }, ref) => (
 <ToastPrimitive.Root
 ref={ref}
 className={cn(
 "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-lg border p-4 pr-8 shadow-lg transition-all",
 "data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-[transform_0.2s_ease-out]",
 "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-right-full",
 toastVariants[variant],
 className
 )}
 {...props}
 >
 <div className="flex flex-col gap-1">
 <div className="text-sm font-semibold">{title}</div>
 {description && <div className="text-xs opacity-90">{description}</div>}
 </div>
 </ToastPrimitive.Root>
 )
);
Toast.displayName = ToastPrimitive.Root.displayName;

const ToastAction = React.forwardRef<
 React.ComponentRef<typeof ToastPrimitive.Action>,
 React.ComponentPropsWithoutRef<typeof ToastPrimitive.Action>
 >(({ className, ...props }, ref) => (
 <ToastPrimitive.Action ref={ref} className={cn("inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium transition-colors hover:bg-gray-100 focus:outline-none disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-gray-700", className)} {...props} />
));
ToastAction.displayName = ToastPrimitive.Action.displayName;

const ToastClose = React.forwardRef<
 React.ComponentRef<typeof ToastPrimitive.Close>,
 React.ComponentPropsWithoutRef<typeof ToastPrimitive.Close>
 >(({ className, ...props }, ref) => (
 <ToastPrimitive.Close ref={ref} className={cn("absolute right-2 top-2 rounded-md p-1 text-gray-500 opacity-70 transition-opacity hover:opacity-100 focus:opacity-100 focus:outline-none dark:text-gray-400", className)} {...props}>
 <X className="h-4 w-4" />
 </ToastPrimitive.Close>
));
ToastClose.displayName = ToastPrimitive.Close.displayName;

const ToastTitle = React.forwardRef<React.ComponentRef<typeof ToastPrimitive.Title>, React.ComponentPropsWithoutRef<typeof ToastPrimitive.Title>>(
 ({ className, ...props }, ref) => (
 <ToastPrimitive.Title ref={ref} className={cn("text-sm font-semibold text-gray-900 dark:text-gray-100", className)} {...props} />
 )
);
ToastTitle.displayName = ToastPrimitive.Title.displayName;

const ToastDescription = React.forwardRef<
 React.ComponentRef<typeof ToastPrimitive.Description>,
 React.ComponentPropsWithoutRef<typeof ToastPrimitive.Description>
 >(({ className, ...props }, ref) => (
 <ToastPrimitive.Description ref={ref} className={cn("text-sm text-gray-500 dark:text-gray-400", className)} {...props} />
 ));
ToastDescription.displayName = ToastPrimitive.Description.displayName;

type ToastViewportProps = React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>;

const ToastViewport = React.forwardRef<React.ComponentRef<typeof ToastPrimitive.Viewport>, ToastViewportProps>(
 ({ className, ...props }, ref) => (
 <ToastPrimitive.Viewport ref={ref} className={cn("fixed top-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]", className)} {...props} />
 )
);
ToastViewport.displayName = ToastPrimitive.Viewport.displayName;

export {
 ToastProvider,
 Toast,
 ToastTitle,
 ToastDescription,
 ToastClose,
 ToastAction,
 ToastViewport,
};
