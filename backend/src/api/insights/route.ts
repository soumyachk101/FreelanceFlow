import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { AIInsightsService } from "../../services/ai-insights.service";
import { successResponse, errorResponse } from "../../utils/response";

export function createInsightsRoutes(aiInsightsService: AIInsightsService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { type, generate } = req.query;

 if (generate === "true") {
 const insights = await aiInsightsService.generateInsights(req.user.id, "USD");
 return successResponse(res, insights);
 }

 if (type) {
 const insights = await aiInsightsService.getByType(req.user.id, type as string);
 return successResponse(res, insights);
 }

 const insights = await aiInsightsService.getInsights(req.user.id);
 return successResponse(res, insights);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch insights", 500);
 }
 });

 router.get("/:type", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const insights = await aiInsightsService.getByType(req.user.id, req.params.type);
 return successResponse(res, insights);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch insights", 500);
 }
 });

 return router;
}