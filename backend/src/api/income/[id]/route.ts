import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { IncomeService } from "../../services/income.service";
import { successResponse, errorResponse } from "../../utils/response";

export function createIncomeByIdRoutes(incomeService: IncomeService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const income = await incomeService.getById(req.user.id, req.params.id);
 return successResponse(res, income);
 } catch (err) {
 if (err instanceof Error && err.message.includes("not found")) {
 return errorResponse(res, err.message, 404);
 }
 return errorResponse(res, "Failed to fetch income record", 500);
 }
 });

 router.put("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const income = await incomeService.update(req.user.id, req.params.id, req.body);
 return successResponse(res, income);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to update income record", 500);
 }
 });

 router.delete("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 await incomeService.delete(req.user.id, req.params.id);
 return successResponse(res, { message: "Income record deleted" });
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to delete income record", 500);
 }
 });

 return router;
}