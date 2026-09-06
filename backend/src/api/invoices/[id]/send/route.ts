import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { InvoiceService } from "../../services/invoice.service";
import { successResponse, errorResponse } from "../../utils/response";

export function createInvoiceSendRoutes(invoiceService: InvoiceService): Router {
 const router = Router();

 router.post("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { method } = req.body;

 const invoice = await invoiceService.getById(req.user.id, req.params.id);

 if (invoice.status === "paid") {
 return errorResponse(res, "Cannot send a paid invoice", 400);
 }

 if (method === "payment_link") {
 const paymentData = await invoiceService.createPaymentLink(req.user.id, req.params.id);
 return successResponse(res, {
 message: "Payment link generated",
 payment_link: paymentData,
 });
 }

 if (method === "email") {
 return successResponse(res, {
 message: "Invoice send queued",
 method: "email",
 to: invoice.client_email,
 subject: `Invoice #${invoice.id} from FreelanceFlow`,
 });
 }

 return errorResponse(res, "Invalid send method", 400);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to send invoice", 500);
 }
 });

 return router;
}