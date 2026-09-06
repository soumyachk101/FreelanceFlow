import { Router, Response } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { InvoiceService } from "../../services/invoice.service";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { createError } from "../../middleware/error-handler";

export function createInvoicePdfRoutes(invoiceService: InvoiceService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res: Response) => {
 try {
 if (!req.user) {
 return res.status(401).json({ error: "Unauthorized" });
 }

 const invoice = await invoiceService.getById(req.user.id, req.params.id);
 const pdfBuffer = await generateInvoicePdf(invoice);

 res.setHeader("Content-Type", "application/pdf");
 res.setHeader("Content-Disposition", `attachment; filename=invoice-${invoice.id}.pdf`);
 res.send(Buffer.from(pdfBuffer));
 } catch (err) {
 if (err instanceof Error && err.message.includes("not found")) {
 return res.status(404).json({ error: err.message });
 }
 console.error("PDF generation error:", err);
 return res.status(500).json({ error: "Failed to generate PDF" });
 }
 });

 return router;
}

async function generateInvoicePdf(invoice: unknown): Promise<Uint8Array> {
 const pdfDoc = await PDFDocument.create();
 const page = pdfDoc.addPage([595, 842]);
 const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
 const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

 let yPos = 780;

 page.drawText("INVOICE", {
 x: 50,
 y: yPos,
 size: 24,
 font: boldFont,
 color: rgb(0.1, 0.1, 0.4),
 });

 yPos -= 30;
 page.drawText(`Invoice ID: ${(invoice as Record<string, string>).id}`, {
 x: 50,
 y: yPos,
 size: 12,
 font,
 });

 yPos -= 20;
 page.drawText(`Date: ${new Date((invoice as Record<string, string>).created_at).toLocaleDateString()}`, {
 x: 50,
 y: yPos,
 size: 12,
 font,
 });

 yPos -= 20;
 page.drawText(`Due Date: ${new Date((invoice as Record<string, string>).due_date).toLocaleDateString()}`, {
 x: 50,
 y: yPos,
 size: 12,
 font,
 });

 yPos -= 20;
 page.drawText(`Status: ${(invoice as Record<string, string>).status.toUpperCase()}`, {
 x: 50,
 y: yPos,
 size: 12,
 font: boldFont,
 color: rgb(0.1, 0.5, 0.1),
 });

 yPos -= 40;
 page.drawText("Bill To:", {
 x: 50,
 y: yPos,
 size: 12,
 font: boldFont,
 });

 yPos -= 20;
 page.drawText((invoice as Record<string, string>).client_name, {
 x: 50,
 y: yPos,
 size: 12,
 font,
 });

 yPos -= 20;
 page.drawText((invoice as Record<string, string>).client_email, {
 x: 50,
 y: yPos,
 size: 12,
 font,
 });

 yPos -= 50;
 page.drawText("Items:", {
 x: 50,
 y: yPos,
 size: 14,
 font: boldFont,
 });

 yPos -= 25;
 const items = (invoice as Record<string, unknown[]>).line_items as unknown[];
 for (const item of items) {
 const desc = (item as Record<string, string>).description;
 const qty = (item as Record<string, number>).quantity;
 const unitPrice = (item as Record<string, number>).unit_price;
 const amount = (item as Record<string, number>).amount;

 page.drawText(`${desc}`, {
 x: 50,
 y: yPos,
 size: 10,
 font,
 });

 page.drawText(`${qty} x ${unitPrice.toFixed(2)} = ${amount.toFixed(2)}`, {
 x: 450,
 y: yPos,
 size: 10,
 font,
 });

 yPos -= 20;
 }

 yPos -= 20;
 page.drawText(`Subtotal: ${(invoice as Record<string, number>).subtotal.toFixed(2)}`, {
 x: 50,
 y: yPos,
 size: 12,
 font,
 });

 yPos -= 20;
 page.drawText(`Tax (${(invoice as Record<string, number>).tax_rate}%): ${(invoice as Record<string, number>).tax_amount.toFixed(2)}`, {
 x: 50,
 y: yPos,
 size: 12,
 font,
 });

 if ((invoice as Record<string, number>).discount_amount > 0) {
 yPos -= 20;
 page.drawText(`Discount: -${(invoice as Record<string, number>).discount_amount.toFixed(2)}`, {
 x: 50,
 y: yPos,
 size: 12,
 font,
 });
 }

 yPos -= 20;
 page.drawText(`TOTAL: ${(invoice as Record<string, number>).total.toFixed(2)} ${(invoice as Record<string, string>).currency}`, {
 x: 50,
 y: yPos,
 size: 14,
 font: boldFont,
 color: rgb(0.1, 0.1, 0.4),
 });

 if ((invoice as Record<string, string>).notes) {
 yPos -= 50;
 page.drawText("Notes:", {
 x: 50,
 y: yPos,
 size: 12,
 font: boldFont,
 });
 yPos -= 20;
 const splitNotes = (invoice as Record<string, string>).notes.match(/.{1,80}/g) || [];
 for (const note of splitNotes.slice(0, 3)) {
 page.drawText(note, {
 x: 50,
 y: yPos,
 size: 10,
 font,
 });
 yPos -= 15;
 }
 }

 return pdfDoc.save();
}