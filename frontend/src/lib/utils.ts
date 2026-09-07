import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
 return twMerge(clsx(inputs));
}

export function formatCurrency(
 amount: number,
 currency: string = "USD",
 locale: string = "en-US"
): string {
 return new Intl.NumberFormat(locale, {
 style: "currency",
 currency,
 }).format(amount);
}

export function formatDate(
 date: string | Date,
 format: string = "MMM d, yyyy"
): string {
 const d = new Date(date);
 return d.toLocaleDateString("en-US", {
 year: "numeric",
 month: "short",
 day: "numeric",
 });
}

export function formatNumber(value: number): string {
 return new Intl.NumberFormat("en-US").format(value);
}

export function formatPercent(value: number): string {
 const sign = value >= 0 ? "+" : "";
 return `${sign}${value.toFixed(1)}%`;
}

export function generateId(): string {
 return Math.random().toString(36).substring(2, 15);
}

export function downloadCSV(data: Record<string, unknown>[], filename: string): void {
 if (!data.length) return;
 const headers = Object.keys(data[0]);
 const csv = [
 headers.join(","),
 ...data.map((row) =>
 headers.map((h) => JSON.stringify(row[h] ?? "")).join(",")
 ),
 ].join("\n");

 const blob = new Blob([csv], { type: "text/csv" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a");
 a.href = url;
 a.download = filename;
 a.click();
 URL.revokeObjectURL(url);
}

export function downloadPDF(
 data: Record<string, unknown>[],
 filename: string
): void {
 const headers = Object.keys(data[0]);
 let table = "| " + headers.join(" | ") + " |\n";
 table += "| " + headers.map(() => "---").join(" | ") + " |\n";
 data.forEach((row) => {
 table +=
 "| " +
 headers.map((h) => JSON.stringify(row[h] ?? "")).join(" | ") +
 " |\n";
 });

 const blob = new Blob([table], { type: "text/markdown" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a");
 a.href = url;
 a.download = filename.replace(".pdf", ".md");
 a.click();
 URL.revokeObjectURL(url);
}
