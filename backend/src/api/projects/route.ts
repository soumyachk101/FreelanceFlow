import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { ProjectService } from "../../services/project.service";
import { paginationSchema } from "../../utils/validators";
import { successResponse, errorResponse, paginatedResponse } from "../../utils/response";
import { createError } from "../../middleware/error-handler";

export function createProjectRoutes(
 projectService: ProjectService
): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { page = "1", page_size = "20", status } = req.query;
 const parsed = paginationSchema.parse({ page, page_size });

 const { data, total } = await projectService.list(
 req.user.id,
 parsed.page,
 parsed.page_size,
 status as string | undefined
 );

 return paginatedResponse(res, data, parsed.page, parsed.page_size, total);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch projects", 500);
 }
 });

 router.get("/:id", async (req: AuthenticatedRequest, res) => {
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

 router.post("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const project = await projectService.create(req.user.id, req.body);
 return successResponse(res, project, 201);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to create project", 500);
 }
 });

 router.put("/:id", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const project = await projectService.update(req.user.id, req.params.id, req.body);
 return successResponse(res, project);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to update project", 500);
 }
 });

 router.delete("/:id", async (req: AuthenticatedRequest, res) => {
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