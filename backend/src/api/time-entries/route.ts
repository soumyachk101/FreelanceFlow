import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { SupabaseClient } from "@supabase/supabase-js";
import { paginationSchema, timeEntrySchema } from "../../utils/validators";
import { successResponse, errorResponse, paginatedResponse } from "../../utils/response";
import { createError } from "../../middleware/error-handler";

export function createTimeEntryRoutes(supabase: SupabaseClient): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { page = "1", page_size = "20", project_id, start_date, end_date, billable } = req.query;
 const parsed = paginationSchema.parse({ page, page_size });

 const from = (parsed.page - 1) * parsed.page_size;
 const to = from + parsed.page_size - 1;

 let query = supabase
 .from("time_entries")
 .select("*", { count: "exact" })
 .eq("user_id", req.user.id)
 .order("start_time", { ascending: false })
 .range(from, to);

 if (project_id) query = query.eq("project_id", project_id as string);
 if (start_date) query = query.gte("start_time", start_date as string);
 if (end_date) query = query.lte("start_time", end_date as string);
 if (billable !== undefined) query = query.eq("billable", billable === "true");

 const { data, error, count } = await query;

 if (error) throw createError(error.message, 400);
 return paginatedResponse(res, data, parsed.page, parsed.page_size, count || 0);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch time entries", 500);
 }
 });

 router.post("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const validated = timeEntrySchema.parse(req.body);

 const { data, error } = await supabase
 .from("time_entries")
 .insert({ ...validated, user_id: req.user.id })
 .select()
 .single();

 if (error) throw createError(error.message, 400);
 return successResponse(res, data, 201);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to create time entry", 500);
 }
 });

 return router;
}