import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { InvoiceService } from "../../services/invoice.service";
import { successResponse, errorResponse } from "../../utils/response";

export function createInvoiceByIdRoutes(invoiceService: InvoiceService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const invoice = await invoiceService.getById(req.user.id, req.params.id);
 return successResponse(res, invoice);
 } catch (err) {
 if (err instanceof Error && err.message.includes("not found")) {
 return errorResponse(res, err.message, 404);
 }
 return errorResponse(res, "Failed to fetch invoice", 500);
 }
 });

 router.put("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { status } = req.body;
 const invoice = await invoiceService.updateStatus(req.user.id, req.params.id, status);
 return successResponse(res, invoice);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to update invoice", 500);
 }
 });

 router.delete("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 await invoiceService.delete(req.user.id, req.params.id);
 return successResponse(res, { message: "Invoice deleted" });
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to delete invoice", 500);
 }
 });

 return router;
}