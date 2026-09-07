"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

interface ProvidersProps {
 children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
 const [queryClient] = useState(
 () =>
 new QueryClient({
 defaultOptions: {
 queries: {
 staleTime: 60 * 1000,
 retry: 1,
 refetchOnWindowFocus: false,
 },
 }),
 );

 return (
 <QueryClientProvider client={queryClient}>
 <ToastProvider>
 <TooltipProvider>
 {children}
 </TooltipProvider>
 </ToastProvider>
 </QueryClientProvider>
 );
}
