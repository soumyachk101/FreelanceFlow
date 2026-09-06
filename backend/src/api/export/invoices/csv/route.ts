import { Router, Response } from "express";
import { AuthenticatedRequest } from "../../../../middleware/auth";
import { InvoiceService } from "../../../../services/invoice.service";

export function createInvoicesCsvExportRoute(invoiceService: InvoiceService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res: Response) => {
 try {
 if (!req.user) {
 return res.status(401).json({ error: "Unauthorized" });
 }

 const { status } = req.query;

 const { data: invoices } = await invoiceService.list(req.user.id, 1, 10000, status as string | undefined);

 const headers = [
 "Invoice ID",
 "Date",
 "Due Date",
 "Client Name",
 "Client Email",
 "Status",
 "Subtotal",
 "Tax Amount",
 "Discount",
 "Total",
 "Currency",
 "Paid At",
];

 const rows = invoices.map(invoice => [
 invoice.id,
 invoice.created_at,
 invoice.due_date,
 `"${invoice.client_name.replace(/"/g, '""')}"`,
 invoice.client_email,
 invoice.status,
 invoice.subtotal.toString(),
 invoice.tax_amount.toString(),
 invoice.discount_amount.toString(),
 invoice.total.toString(),
 invoice.currency,
 invoice.paid_at || "",
]);

 const csv = [
 headers.join(","),
 ...rows.map(row => row.join(",")),
].join("\n");

 const filename = `invoices_${new Date().toISOString().split("T")[0]}.csv`;

 res.setHeader("Content-Type", "text/csv");
 res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
 res.send(csv);
 } catch (err) {
 console.error("Export error:", err);
 res.status(500).json({ error: "Failed to export invoices" });
 }
 });

 return router;
}