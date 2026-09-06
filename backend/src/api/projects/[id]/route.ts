import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { ProjectService } from "../../services/project.service";
import { successResponse, errorResponse } from "../../utils/response";
import { createError } from "../../middleware/error-handler";

export function createProjectByIdRoutes(projectService: ProjectService): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const project = await projectService.getById(req.user.id, req.params.id);
 return successResponse(res, project);
 } catch (err) {
 if (err instanceof Error && err.message.includes("not found")) {
 return errorResponse(res, err.message, 404);
 }
 return errorResponse(res, "Failed to fetch project", 500);
 }
 });

 router.put("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const project = await projectService.update(req.user.id, req.params.id, req.body);
 return successResponse(res, project);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to update project", 500);
 }
 });

 router.delete("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 await projectService.delete(req.user.id, req.params.id);
 return successResponse(res, { message: "Project deleted" });
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to delete project", 500);
 }
 });

 return router;
}