import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { IncomeService } from "../../services/income.service";
import { paginationSchema } from "../../utils/validators";
import { successResponse, errorResponse, paginatedResponse } from "../../utils/response";

export function createIncomeRoutes(incomeService: IncomeService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { page = "1", page_size = "20", project_id, start_date, end_date } = req.query;
 const parsed = paginationSchema.parse({ page, page_size });

 const { data, total } = await incomeService.list(req.user.id, parsed.page, parsed.page_size, {
 project_id: project_id as string | undefined,
 start_date: start_date as string | undefined,
 end_date: end_date as string | undefined,
 });

 return paginatedResponse(res, data, parsed.page, parsed.page_size, total);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch income records", 500);
 }
 });

 router.post("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const income = await incomeService.create(req.user.id, req.body);
 return successResponse(res, income, 201);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to create income record", 500);
 }
 });

 return router;
}