import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { ApiResponse, PaginatedResponse, PaginationParams } from "../types";

export function successResponse<T>(
 res: Response<T>,
 data: T,
 message?: string,
 statusCode: number = 200
): void {
 const response: ApiResponse<T> = {
 success: true,
 data,
 message,
 };
 res.status(statusCode).json(response);
}

export function errorResponse(
 res: Response,
 error: string,
 statusCode: number = 400
): void {
 res.status(statusCode).json({ success: false, error });
}

export function paginatedResponse<T>(
 res: Response<T>,
 data: T[],
 total: number,
 page: number,
 limit: number
): void {
 const totalPages = Math.ceil(total / limit);
 const response: PaginatedResponse<T> = {
 data,
 total,
 page,
 limit,
 total_pages: totalPages,
 };
 res.status(200).json({ success: true, data: response });
}

export function calculatePagination(req: AuthenticatedRequest): {
 page: number;
 limit: number;
 offset: number;
 sort_by: string;
 sort_order: string;
 } {
 const page = Math.max(1, parseInt(req.query.page as string) || 1);
 const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
 const offset = (page - 1) * limit;
 const sort_by = (req.query.sort_by as string) || "created_at";
 const sort_order = req.query.sort_order === "asc" ? "asc" : "desc";

 return { page, limit, offset, sort_by, sort_order };
}

export function parseDateRange(req: AuthenticatedRequest): {
 start_date: string | null;
 end_date: string | null;
 } {
 const start_date = (req.query.start_date as string) || null;
 const end_date = (req.query.end_date as string) || null;
 return { start_date, end_date };
}

export function formatCurrency(amount: number, currency: string = "USD"): string {
 return new Intl.NumberFormat("en-US", {
 style: "currency",
 currency,
 minimumFractionDigits: 2,
 maximumFractionDigits: 2,
 }).format(amount);
}

export function formatDate(date: string | Date): string {
 return new Date(date).toISOString().split("T")[0];
}

export function formatDateTime(date: string | Date): string {
 return new Date(date).toISOString();
}

export function generateInvoiceNumber(): string {
 const now = new Date();
 const year = now.getFullYear();
 const month = String(now.getMonth() + 1).padStart(2, "0");
 const random = Math.floor(Math.random() * 10000)
 .toString()
 .padStart(4, "0");
 return `INV-${year}${month}-${random}`;
}

export function parseCSV(csv: string): Record<string, string>[] {
 const lines = csv.trim().split("\n");
 if (lines.length < 2) return [];

 const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
 const rows: Record<string, string>[] = [];

 for (let i = 1; i < lines.length; i++) {
 const values = parseCSVLine(lines[i]);
 if (values.length !== headers.length) continue;

 const row: Record<string, string> = {};
 headers.forEach((header, idx) => {
 row[header] = values[idx]?.replace(/^"|"$/g, "") || "";
 });
 rows.push(row);
 }

 return rows;
}

function parseCSVLine(line: string): string[] {
 const values: string[] = [];
 let current = "";
 let inQuotes = false;

 for (let i = 0; i < line.length; i++) {
 const char = line[i];

 if (char === '"') {
 if (inQuotes && line[i + 1] === '"') {
 current += '"';
 i++;
 } else {
 inQuotes = !inQuotes;
 }
 } else if (char === "," && !inQuotes) {
 values.push(current);
 current = "";
 } else {
 current += char;
 }
 }

 values.push(current);
 return values;
}

export function toCSV(data: Record<string, unknown>[]): string {
 if (data.length === 0) return "";

 const headers = Object.keys(data[0]);
 const lines = [headers.join(",")];

 for (const row of data) {
 const values = headers.map((header) => {
 const value = row[header];
 const strValue = value === null || value === undefined ? "" : String(value);
 return strValue.includes(",") || strValue.includes('"') || strValue.includes("\n")
 ? `"${strValue.replace(/"/g, '""')}"`
 : strValue;
 });
 lines.push(values.join(","));
 }

 return lines.join("\n");
}
