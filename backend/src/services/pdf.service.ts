import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import type { Invoice } from '../types';

export async function generateInvoicePDF(invoice: Invoice): Promise<Buffer> {
 const pdfDoc = await PDFDocument.create();
 const page = pdfDoc.addPage([612, 792]); // Letter size
 const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
 const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

 const margin = 50;
 let y = 750;

 // Header
 page.drawText('INVOICE', { x: margin, y, size: 24, font: boldFont, color: rgb(0.15, 0.15, 0.4) });
 y -= 40;

 // Invoice details
 page.drawText(`Invoice Number: ${invoice.invoiceNumber}`, {
 x: margin,
 y,
 size: 11,
 font: boldFont,
 color: rgb(0.15, 0.15, 0.4),
 });
 y -= 20;

 const statusText = invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1);
 page.drawText(`Status: ${statusText}`, { x: margin, y, size: 10, font });
 y -= 30;

 // Line items header
 page.drawText('Description', { x: margin, y, size: 10, font: boldFont });
 page.drawText('Qty', { x: 300, y, size: 10, font: boldFont });
 page.drawText('Rate', { x: 380, y, size: 10, font: boldFont });
 page.drawText('Amount', { x: 480, y, size: 10, font: boldFont });
 y -= 20;

 // Line items
 const lineItems = invoice.lineItems as Array<{
 description: string;
 quantity: number;
 rate: number;
 amount: number;
 }>;

 for (const item of lineItems) {
 page.drawText(item.description, { x: margin, y, size: 9, font });
 page.drawText(item.quantity.toString(), { x: 300, y, size: 9, font });
 page.drawText(`$${item.rate.toFixed(2)}`, { x: 380, y, size: 9, font });
 page.drawText(`$${item.amount.toFixed(2)}`, { x: 480, y, size: 9, font });
 y -= 18;
 }

 y -= 20;
 page.drawLine({
 start: { x: margin, y },
 end: { x: 560, y },
 thickness: 1,
 color: rgb(0.15, 0.15, 0.4),
 });
 y -= 20;

 // Totals
 const subtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
 page.drawText(`Subtotal: $${subtotal.toFixed(2)}`, {
 x: 400,
 y,
 size: 10,
 font: boldFont,
 });
 y -= 20;

 if (invoice.taxRate > 0) {
 page.drawText(`Tax (${invoice.taxRate}%): $${invoice.taxAmount.toFixed(2)}`, {
 x: 400,
 y,
 size: 10,
 font: boldFont,
 });
 y -= 20;
 }

 if (invoice.discount > 0) {
 page.drawText(`Discount: $${invoice.discount.toFixed(2)}`, {
 x: 400,
 y,
 size: 10,
 font: boldFont,
 });
 y -= 20;
 }

 page.drawText(`Total: $${invoice.total.toFixed(2)}`, {
 x: 400,
 y,
 size: 12,
 font: boldFont,
 color: rgb(0.15, 0.15, 0.4),
 });

 y -= 40;

 // Notes
 if (invoice.notes) {
 page.drawText('Notes:', { x: margin, y, size: 10, font: boldFont });
 y -= 15;
 const splitNotes = wrapText(invoice.notes, 60);
 for (const note of splitNotes) {
 page.drawText(note, { x: margin, y, size: 9, font });
 y -= 14;
 }
 }

 const pdfBytes = await pdfDoc.save();
 return Buffer.from(pdfBytes);
}

function wrapText(text: string, maxChars: number): string[] {
 const words = text.split(' ');
 const lines: string[] = [];
 let currentLine = '';

 for (const word of words) {
 if ((currentLine + ' ' + word).trim().length <= maxChars) {
 currentLine = (currentLine + ' ' + word).trim();
 } else {
 if (currentLine) lines.push(currentLine);
 currentLine = word;
 }
 }
 if (currentLine) lines.push(currentLine);
 return lines;
}

export async function generatePayslipPDF(data: {
 employeeName: string;
 period: string;
 grossPay: number;
 deductions: Array<{ name: string; amount: number }>;
 netPay: number;
}): Promise<Buffer> {
 const pdfDoc = await PDFDocument.create();
 const page = pdfDoc.addPage([612, 792]);
 const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
 const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

 const margin = 50;
 let y = 750;

 page.drawText('PAYSLIP', { x: margin, y, size: 20, font: boldFont, color: rgb(0.15, 0.15, 0.4) });
 y -= 40;

 page.drawText(`Employee: ${data.employeeName}`, { x: margin, y, size: 11, font });
 y -= 20;
 page.drawText(`Period: ${data.period}`, { x: margin, y, size: 11, font });
 y -= 30;

 page.drawText(`Gross Pay: $${data.grossPay.toFixed(2)}`, { x: margin, y, size: 11, font });
 y -= 25;

 for (const deduction of data.deductions) {
 page.drawText(`${deduction.name}: -$${deduction.amount.toFixed(2)}`, {
 x: margin,
 y,
 size: 10,
 font,
 });
 y -= 18;
 }

 y -= 10;
 page.drawText(`Net Pay: $${data.netPay.toFixed(2)}`, {
 x: margin,
 y,
 size: 12,
 font: boldFont,
 color: rgb(0.15, 0.15, 0.4),
 });

 const pdfBytes = await pdfDoc.save();
 return Buffer.from(pdfBytes);
}

export async function generateReportPDF(title: string, sections: Array<{
 heading: string;
 lines: string[];
}>): Promise<Buffer> {
 const pdfDoc = await PDFDocument.create();
 const page = pdfDoc.addPage([612, 792]);
 const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
 const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

 const margin = 50;
 let y = 750;

 page.drawText(title, { x: margin, y, size: 20, font: boldFont, color: rgb(0.15, 0.15, 0.4) });
 y -= 40;

 for (const section of sections) {
 page.drawText(section.heading, { x: margin, y, size: 12, font: boldFont });
 y -= 20;

 for (const line of section.lines) {
 page.drawText(line, { x: margin + 20, y, size: 10, font });
 y -= 16;
 }

 y -= 20;
 if (y < 100) {
 page = pdfDoc.addPage([612, 792]);
 y = 750;
 }
 }

 const pdfBytes = await pdfDoc.save();
 return Buffer.from(pdfBytes);
}
