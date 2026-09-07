"use client";

import { Component, ReactNode } from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
 children: ReactNode;
 fallback?: ReactNode;
}

interface ErrorBoundaryState {
 hasError: boolean;
 error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
 constructor(props: ErrorBoundaryProps) {
 super(props);
 this.state = { hasError: false, error: null };
 }

 static getDerivedStateFromError(error: Error): ErrorBoundaryState {
 return { hasError: true, error };
 }

 componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
 console.error("Error caught by ErrorBoundary:", error, errorInfo);
 }

 resetError = () => {
 this.setState({ hasError: false, error: null });
 };

 render() {
 if (this.state.hasError) {
 if (this.props.fallback) {
 return this.props.fallback;
 }

 return (
 <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-xl border border-gray-200 bg-white p-8 dark:border-gray-700 dark:bg-gray-800">
 <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/20">
 <AlertTriangle className="h-6 w-6" />
 </div>
 <div className="text-center">
 <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Something went wrong</h2>
 <p className="mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">
 {this.state.error?.message || "An unexpected error occurred. Please try again."}
 </p>
 </div>
 <Button onClick={this.resetError} variant="outline" size="sm">
 <RefreshCcw className="h-4 w-4" />
 Try again
 </Button>
 </div>
 );
 }

 return this.props.children;
 }
}
