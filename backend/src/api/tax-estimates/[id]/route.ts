import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { TaxService } from "../../services/tax.service";
import { successResponse, errorResponse } from "../../utils/response";

export function createTaxEstimateByIdRoutes(taxService: TaxService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const estimate = await taxService.getEstimate(req.user.id, parseInt(req.params.id));
 if (!estimate) {
 return errorResponse(res, "Tax estimate not found", 404);
 }
 return successResponse(res, estimate);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch tax estimate", 500);
 }
 });

 return router;
}