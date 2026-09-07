"use client";

import { ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
 Table,
 TableBody,
 TableCell,
 TableHead,
 TableHeader,
 TableRow,
} from "@/components/ui/table";

interface DataTableColumn<T> {
 key: string;
 header: string;
 accessor?: keyof T | ((row: T) => ReactNode);
 sortable?: boolean;
 className?: string;
 render?: (row: T) => ReactNode;
}

interface DataTableProps<T> {
 columns: DataTableColumn<T>[];
 data: T[];
 emptyState?: ReactNode;
 onRowClick?: (row: T) => void;
 sortBy?: string;
 sortOrder?: "asc" | "desc";
 onSort?: (key: string) => void;
}

export function DataTable<T extends Record<string, unknown>>({
 columns,
 data,
 emptyState,
 onRowClick,
 sortBy,
 sortOrder,
 onSort,
}: DataTableProps<T>) {
 if (!data.length && emptyState) {
 return <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">{emptyState}</div>;
 }

 return (
 <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
 <Table>
 <TableHeader>
 <TableRow>
 {columns.map((column) => (
 <TableHead
 key={column.key}
 className={cn(column.className, column.sortable && "cursor-pointer select-none")}
 onClick={() => column.sortable && onSort?.(column.key)}
 >
 <div className="flex items-center gap-1">
 {column.header}
 {column.sortable && sortBy === column.key && (
 sortOrder === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
 )}
 </div>
 </TableHead>
 ))}
 </TableHeader>
 <TableBody>
 {data.map((row, index) => (
 <TableRow
 key={index}
 onClick={() => onRowClick?.(row)}
 className={onRowClick && "cursor-pointer"}
 >
 {columns.map((column) => (
 <TableCell key={column.key} className={column.className}>
 {column.render
 ? column.render(row)
 : column.accessor
 ? typeof column.accessor === "function"
 ? column.accessor(row)
 : (row[column.accessor] as ReactNode)
 : null}
 </TableCell>
 ))}
 </TableRow>
 ))}
 </TableBody>
 </Table>
 </div>
 );
}
