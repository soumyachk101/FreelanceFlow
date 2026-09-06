import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { InvoiceService } from "../../services/invoice.service";
import { paginationSchema } from "../../utils/validators";
import { successResponse, errorResponse, paginatedResponse } from "../../utils/response";

export function createInvoiceRoutes(invoiceService: InvoiceService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { page = "1", page_size = "20", status } = req.query;
 const parsed = paginationSchema.parse({ page, page_size });

 const { data, total } = await invoiceService.list(
 req.user.id,
 parsed.page,
 parsed.page_size,
 status as string | undefined
 );

 return paginatedResponse(res, data, parsed.page, parsed.page_size, total);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch invoices", 500);
 }
 });

 router.post("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const invoice = await invoiceService.create(req.user.id, req.body);
 return successResponse(res, invoice, 201);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to create invoice", 500);
 }
 });

 return router;
}