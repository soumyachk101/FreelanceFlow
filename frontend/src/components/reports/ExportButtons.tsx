"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { downloadCSV, downloadPDF } from "@/lib/utils";

interface ExportButtonsProps {
 data: Record<string, unknown>[];
 filename: string;
 disabled?: boolean;
}

export function ExportButtons({ data, filename, disabled }: ExportButtonsProps) {
 const [exporting, setExporting] = useState(false);

 const handleExport = (format: "csv" | "pdf") => {
 setExporting(true);
 try {
 if (format === "csv") {
 downloadCSV(data, filename.replace(".pdf", ".csv"));
 } else {
 downloadPDF(data, filename);
 }
 } finally {
 setExporting(false);
 }
 };

 return (
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button variant="outline" disabled={disabled || exporting}>
 <Download className="h-4 w-4" />
 {exporting ? "Exporting..." : "Export"}
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end">
 <DropdownMenuItem onClick={() => handleExport("csv")}>
 <FileText className="h-4 w-4" />
 Export as CSV
 </DropdownMenuItem>
 <DropdownMenuItem onClick={() => handleExport("pdf")}>
 <FileText className="h-4 w-4" />
 Export as PDF
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 );
}
