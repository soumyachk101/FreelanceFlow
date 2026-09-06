import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { TaxService } from "../../services/tax.service";
import { successResponse, errorResponse, paginatedResponse } from "../../utils/response";
import { createError } from "../../middleware/error-handler";

export function createTaxEstimateRoutes(taxService: TaxService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const estimates = await taxService.listEstimates(req.user.id);
 return successResponse(res, estimates);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch tax estimates", 500);
 }
 });

 router.post("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { tax_year, currency } = req.body;

 if (!tax_year) {
 return errorResponse(res, "tax_year is required", 400);
 }

 const currentYear = new Date().getFullYear();
 const year = parseInt(tax_year as string);
 if (isNaN(year) || year < 2020 || year > currentYear + 1) {
 return errorResponse(res, `tax_year must be between 2020 and ${currentYear + 1}`, 400);
 }

 const estimate = await taxService.calculate(req.user.id, year, currency || "USD");
 return successResponse(res, estimate, 201);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to calculate tax estimate", 500);
 }
 });

 return router;
}