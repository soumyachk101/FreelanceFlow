import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { ExpenseService } from "../../services/expense.service";
import { successResponse, errorResponse } from "../../utils/response";

export function createExpenseSummaryRoutes(expenseService: ExpenseService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { start_date, end_date, currency } = req.query;

 const summary = await expenseService.getSummary(
 req.user.id,
 start_date as string | undefined,
 end_date as string | undefined,
 currency as string | undefined
 );

 return successResponse(res, summary);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch expense summary", 500);
 }
 });

 return router;
}