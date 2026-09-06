import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { ExpenseService } from "../../services/expense.service";
import { successResponse, errorResponse } from "../../utils/response";

export function createExpenseByIdRoutes(expenseService: ExpenseService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const expense = await expenseService.getById(req.user.id, req.params.id);
 return successResponse(res, expense);
 } catch (err) {
 if (err instanceof Error && err.message.includes("not found")) {
 return errorResponse(res, err.message, 404);
 }
 return errorResponse(res, "Failed to fetch expense", 500);
 }
 });

 router.put("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const expense = await expenseService.update(req.user.id, req.params.id, req.body);
 return successResponse(res, expense);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to update expense", 500);
 }
 });

 router.delete("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 await expenseService.delete(req.user.id, req.params.id);
 return successResponse(res, { message: "Expense deleted" });
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to delete expense", 500);
 }
 });

 return router;
}