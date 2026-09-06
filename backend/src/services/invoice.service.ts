import { SupabaseClient } from "@supabase/supabase-js";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { CreateInvoiceInput, Invoice, InvoiceItem, InvoiceFilter } from "../../types";
import { calculatePagination, paginatedResponse, generateInvoiceNumber, formatCurrency, formatDate } from "../../utils/response";
import { convertAmount } from "../../utils/currency";

export class InvoiceService {
 constructor(private supabase: SupabaseClient) {}

 async create(userId: string, input: CreateInvoiceInput): Promise<Invoice> {
 const invoiceNumber = generateInvoiceNumber();

 const subtotal = input.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
 const discountAmount = subtotal * (input.discount_rate / 100);
 const afterDiscount = subtotal - discountAmount;
 const taxAmount = afterDiscount * (input.tax_rate / 100);
 const total = afterDiscount + taxAmount;

 const { data, error } = await this.supabase
 .from("invoices")
 .insert({
 user_id: userId,
 project_id: input.project_id,
 invoice_number: invoiceNumber,
 status: "draft",
 items: input.items,
 subtotal: Math.round(subtotal * 100) / 100,
 tax_rate: input.tax_rate,
 tax_amount: Math.round(taxAmount * 100) / 100,
 discount_rate: input.discount_rate,
 discount_amount: Math.round(discountAmount * 100) / 100,
 total: Math.round(total * 100) / 100,
 currency: input.currency,
 due_date: input.due_date,
 notes: input.notes || null,
 })
 .select("*")
 .single();

 if (error) throw new Error(error.message);
 return data as Invoice;
 }

 async findAll(userId: string, filter: InvoiceFilter): Promise<PaginatedResponse<Invoice>> {
 let query = this.supabase.from("invoices").select("*", { count: "exact" }).eq("user_id", userId);

 if (filter.status) {
 query = query.eq("status", filter.status);
 }

 if (filter.project_id) {
 query = query.eq("project_id", filter.project_id);
 }

 if (filter.start_date) {
 query = query.gte("created_at", filter.start_date);
 }

 if (filter.end_date) {
 query = query.lte("created_at", filter.end_date);
 }

 const { page, limit, offset, sort_by, sort_order } = calculatePagination(filter as Record<string, unknown>);
 query = query.order(sort_by, { ascending: sort_order === "asc" }).range(offset, offset + limit - 1);

 const { data, error, count } = await query;

 if (error) throw new Error(error.message);

 return {
 data: (data as Invoice[]) || [],
 total: count || 0,
 page,
 limit,
 total_pages: Math.ceil((count || 0) / limit),
 };
 }

 async findById(userId: string, invoiceId: string): Promise<Invoice> {
 const { data, error } = await this.supabase
 .from("invoices")
 .select("*")
 .eq("user_id", userId)
 .eq("id", invoiceId)
 .single();

 if (error) throw new Error(error.message || "Invoice not found");
 return data as Invoice;
 }

 async findByNumber(userId: string, invoiceNumber: string): Promise<Invoice> {
 const { data, error } = await this.supabase
 .from("invoices")
 .select("*")
 .eq("user_id", userId)
 .eq("invoice_number", invoiceNumber)
 .single();

 if (error) throw new Error(error.message || "Invoice not found");
 return data as Invoice;
 }

 async update(userId: string, invoiceId: string, input: Partial<CreateInvoiceInput>): Promise<Invoice> {
 const updates: Record<string, unknown> = { ...input };

 if (input.items) {
 const subtotal = input.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
 updates.subtotal = Math.round(subtotal * 100) / 100;
 updates.tax_amount = Math.round(subtotal * (updates.tax_rate ?? 0) / 100 * 100) / 100;
 updates.discount_amount = Math.round(subtotal * (updates.discount_rate ?? 0) / 100 * 100) / 100;
 updates.total = Math.round((subtotal - updates.discount_amount + updates.tax_amount) * 100) / 100;
 }

 const { data, error } = await this.supabase
 .from("invoices")
 .update(updates)
 .eq("user_id", userId)
 .eq("id", invoiceId)
 .select("*")
 .single();

 if (error) throw new Error(error.message || "Invoice not found");
 return data as Invoice;
 }

 async markAsSent(userId: string, invoiceId: string): Promise<Invoice> {
 const { data, error } = await this.supabase
 .from("invoices")
 .update({ status: "sent", sent_at: new Date().toISOString() })
 .eq("user_id", userId)
 .eq("id", invoiceId)
 .select("*")
 .single();

 if (error) throw new Error(error.message || "Invoice not found");
 return data as Invoice;
 }

 async markAsPaid(userId: string, invoiceId: string): Promise<Invoice> {
 const { data, error } = await this.supabase
 .from("invoices")
 .update({ status: "paid", paid_date: new Date().toISOString() })
 .eq("user_id", userId)
 .eq("id", invoiceId)
 .select("*")
 .single();

 if (error) throw new Error(error.message || "Invoice not found");
 return data as Invoice;
 }

 async cancel(userId: string, invoiceId: string): Promise<Invoice> {
 const { data, error } = await this.supabase
 .from("invoices")
 .update({ status: "cancelled" })
 .eq("user_id", userId)
 .eq("id", invoiceId)
 .select("*")
 .single();

 if (error) throw new Error(error.message || "Invoice not found");
 return data as Invoice;
 }

 async delete(userId: string, invoiceId: string): Promise<void> {
 const { error } = await this.supabase
 .from("invoices")
 .delete()
 .eq("user_id", userId)
 .eq("id", invoiceId);

 if (error) throw new Error(error.message || "Invoice not found");
 }

 async getOverdueInvoices(userId: string): Promise<Invoice[]> {
 const { data, error } = await this.supabase
 .from("invoices")
 .select("*")
 .eq("user_id", userId)
 .in("status", ["sent"])
 .lt("due_date", new Date().toISOString())
 .order("due_date", { ascending: true });

 if (error) throw new Error(error.message);
 return (data as Invoice[]) || [];
 }

 async generatePDF(invoiceId: string, userId: string): Promise<Buffer> {
 const invoice = await this.findById(userId, invoiceId);

 const pdfDoc = await PDFDocument.create();
 const page = pdfDoc.addPage([595, 842]);
 const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
 const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

 const { data: project } = await this.supabase
 .from("projects")
 .select("*")
 .eq("id", invoice.project_id)
 .single();

 let yPosition = 700;

 page.drawText("INVOICE", { x: 50, y: yPosition, size: 24, font: boldFont });
 yPosition -= 40;

 page.drawText(`Invoice Number: ${invoice.invoice_number}`, { x: 50, y: yPosition, size: 12, font });
 yPosition -= 20;
 page.drawText(`Date: ${formatDate(invoice.created_at)}`, { x: 50, y: yPosition, size: 12, font });
 yPosition -= 20;
 page.drawText(`Due Date: ${formatDate(invoice.due_date)}`, { x: 50, y: yPosition, size: 12, font });
 yPosition -= 20;
 page.drawText(`Status: ${invoice.status.toUpperCase()}`, { x: 50, y: yPosition, size: 12, font });
 yPosition -= 40;

 page.drawText("Bill To:", { x: 50, y: yPosition, size: 12, font: boldFont });
 yPosition -= 20;
 page.drawText(project?.client_name || "Client", { x: 50, y: yPosition, size: 11, font });
 if (project?.client_email) {
 yPosition -= 15;
 page.drawText(project.client_email, { x: 50, y: yPosition, size: 11, font });
 }
 yPosition -= 40;

 page.drawText("Description", { x: 50, y: yPosition, size: 11, font: boldFont });
 page.drawText("Qty", { x: 350, y: yPosition, size: 11, font: boldFont });
 page.drawText("Unit Price", { x: 400, y: yPosition, size: 11, font: boldFont });
 page.drawText("Amount", { x: 480, y: yPosition, size: 11, font: boldFont });
 yPosition -= 5;
 page.drawLine({ x: 50, y: yPosition, width: 495, thickness: 1, color: rgb(0.8, 0.8, 0.8) });
 yPosition -= 20;

 for (const item of invoice.items) {
 const amount = item.quantity * item.unit_price;
 page.drawText(item.description.substring(0, 35), { x: 50, y: yPosition, size: 10, font });
 page.drawText(item.quantity.toString(), { x: 355, y: yPosition, size: 10, font });
 page.drawText(formatCurrency(item.unit_price, invoice.currency), { x: 400, y: yPosition, size: 10, font });
 page.drawText(formatCurrency(amount, invoice.currency), { x: 480, y: yPosition, size: 10, font });
 yPosition -= 20;
 }

 yPosition -= 20;
 page.drawLine({ x: 50, y: yPosition, width: 495, thickness: 1, color: rgb(0.8, 0.8, 0.8) });
 yPosition -= 25;

 page.drawText(`Subtotal:`, { x: 380, y: yPosition, size: 11, font: boldFont });
 page.drawText(formatCurrency(invoice.subtotal, invoice.currency), { x: 480, y: yPosition, size: 11, font });
 yPosition -= 18;

 if (invoice.discount_rate > 0) {
 page.drawText(`Discount (${invoice.discount_rate}%):`, { x: 380, y: yPosition, size: 11, font: boldFont });
 page.drawText(`-${formatCurrency(invoice.discount_amount, invoice.currency)}`, { x: 480, y: yPosition, size: 11, font });
 yPosition -= 18;
 }

 if (invoice.tax_rate > 0) {
 page.drawText(`Tax (${invoice.tax_rate}%):`, { x: 380, y: yPosition, size: 11, font: boldFont });
 page.drawText(formatCurrency(invoice.tax_amount, invoice.currency), { x: 480, y: yPosition, size: 11, font });
 yPosition -= 18;
 }

 page.drawText("TOTAL:", { x: 380, y: yPosition, size: 13, font: boldFont });
 page.drawText(formatCurrency(invoice.total, invoice.currency), { x: 480, y: yPosition, size: 13, font: boldFont });

 if (invoice.notes) {
 yPosition -= 50;
 page.drawText("Notes:", { x: 50, y: yPosition, size: 11, font: boldFont });
 yPosition -= 18;
 const splitNotes = invoice.notes.match(/.{1,50}/g) || [invoice.notes];
 for (const note of splitNotes.slice(0, 3)) {
 page.drawText(note, { x: 50, y: yPosition, size: 10, font });
 yPosition -= 15;
 }
 }

 const pdfBytes = await pdfDoc.save();
 return Buffer.from(pdfBytes);
 }
}
