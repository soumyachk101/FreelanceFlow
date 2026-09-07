"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaginationProps {
 currentPage: number;
 totalPages: number;
 onPageChange: (page: number) => void;
 showFirstLast?: boolean;
 className?: string;
}

export function Pagination({
 currentPage,
 totalPages,
 onPageChange,
 showFirstLast = true,
 className,
}: PaginationProps) {
 const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
 if (totalPages <= 5) return i + 1;
 if (currentPage <= 3) return i + 1;
 if (currentPage >= totalPages - 2) return totalPages - 4 + i;
 return currentPage - 2 + i;
 });

 return (
 <nav className={cn("flex items-center justify-between gap-2", className)}>
 <div className="text-sm text-gray-500 dark:text-gray-400">
 Page {currentPage} of {totalPages}
 </div>
 <div className="flex items-center gap-1">
 {showFirstLast && (
 <Button
 variant="outline"
 size="icon-sm"
 onClick={() => onPageChange(1)}
 disabled={currentPage === 1}
 >
 <ChevronLeft className="h-3 w-3" />
 <span className="sr-only">First</span>
 </Button>
 )}
 <Button
 variant="outline"
 size="icon-sm"
 onClick={() => onPageChange(currentPage - 1)}
 disabled={currentPage === 1}
 >
 <ChevronLeft className="h-4 w-4" />
 </Button>
 {pages.map((p) => (
 <Button
 key={p}
 variant={p === currentPage ? "default" : "outline"}
 size="icon-sm"
 onClick={() => onPageChange(p)}
 className="w-8"
 >
 {p}
 </Button>
 ))}
 <Button
 variant="outline"
 size="icon-sm"
 onClick={() => onPageChange(currentPage + 1)}
 disabled={currentPage === totalPages}
 >
 <ChevronRight className="h-4 w-4" />
 </Button>
 {showFirstLast && (
 <Button
 variant="outline"
 size="icon-sm"
 onClick={() => onPageChange(totalPages)}
 disabled={currentPage === totalPages}
 >
 <ChevronRight className="h-3 w-3" />
 <span className="sr-only">Last</span>
 </Button>
 )}
 </div>
 </nav>
 );
}
