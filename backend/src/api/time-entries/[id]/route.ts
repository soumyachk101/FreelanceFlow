import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { SupabaseClient } from "@supabase/supabase-js";
import { successResponse, errorResponse } from "../../utils/response";
import { createError } from "../../middleware/error-handler";

export function createTimeEntryByIdRoutes(supabase: SupabaseClient): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { data, error } = await supabase
 .from("time_entries")
 .select("*")
 .eq("id", req.params.id)
 .eq("user_id", req.user.id)
 .single();

 if (error) return errorResponse(res, "Time entry not found", 404);
 return successResponse(res, data);
 } catch (err) {
 return errorResponse(res, "Failed to fetch time entry", 500);
 }
 });

 router.put("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const updates = req.body;
 if (updates.start_time && updates.end_time) {
 const start = new Date(updates.start_time);
 const end = new Date(updates.end_time);
 updates.duration_minutes = Math.round((end.getTime() - start.getTime()) / 60000);
 }

 const { data, error } = await supabase
 .from("time_entries")
 .update({ ...updates, updated_at: new Date().toISOString() })
 .eq("id", req.params.id)
 .eq("user_id", req.user.id)
 .select()
 .single();

 if (error) return errorResponse(res, "Time entry not found", 404);
 return successResponse(res, data);
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to update time entry", 500);
 }
 });

 router.delete("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { error } = await supabase
 .from("time_entries")
 .delete()
 .eq("id", req.params.id)
 .eq("user_id", req.user.id);

 if (error) return errorResponse(res, "Time entry not found", 404);
 return successResponse(res, { message: "Time entry deleted" });
 } catch (err) {
 return errorResponse(res, "Failed to delete time entry", 500);
 }
 });

 return router;
}