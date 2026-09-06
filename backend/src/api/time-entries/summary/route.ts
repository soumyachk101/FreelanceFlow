import { Router } from "express";
import { AuthenticatedRequest } from "../../middleware/auth";
import { SupabaseClient } from "@supabase/supabase-js";
import { successResponse, errorResponse } from "../../utils/response";

export function createTimeEntrySummaryRoutes(supabase: SupabaseClient): Router {
 const router = Router();

 router.get("/", async (req: AuthenticatedRequest, res) => {
 try {
 if (!req.user) return errorResponse(res, "Unauthorized", 401);

 const { start_date, end_date } = req.query;

 let query = supabase
 .from("time_entries")
 .select("*")
 .eq("user_id", req.user.id)
 .not("end_time", "is", null);

 if (start_date) query = query.gte("start_time", start_date as string);
 if (end_date) query = query.lte("start_time", end_date as string);

 const { data, error } = await query;

 if (error) throw new Error(error.message);

 const entries = data || [];

 const totalMinutes = entries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0);
 const billableMinutes = entries
 .filter(e => e.billable)
 .reduce((sum, e) => sum + (e.duration_minutes || 0), 0);

 const byDay: Record<string, { total: number; billable: number; count: number }> = {};
 const byProject: Record<string, { total: number; billable: number; count: number }> = {};

 for (const entry of entries) {
 const dayKey = entry.start_time.substring(0, 10);
 if (!byDay[dayKey]) byDay[dayKey] = { total: 0, billable: 0, count: 0 };
 byDay[dayKey].total += entry.duration_minutes || 0;
 if (entry.billable) byDay[dayKey].billable += entry.duration_minutes || 0;
 byDay[dayKey].count += 1;

 const projId = entry.project_id || "no-project";
 if (!byProject[projId]) byProject[projId] = { total: 0, billable: 0, count: 0 };
 byProject[projId].total += entry.duration_minutes || 0;
 if (entry.billable) byProject[projId].billable += entry.duration_minutes || 0;
 byProject[projId].count += 1;
 }

 return successResponse(res, {
 total_entries: entries.length,
 total_minutes,
 total_hours: Math.round((totalMinutes / 60) * 100) / 100,
 billable_minutes: billableMinutes,
 billable_hours: Math.round((billableMinutes / 60) * 100) / 100,
 billable_percentage: totalMinutes > 0 ? Math.round((billableMinutes / totalMinutes) * 100) : 0,
 by_day: byDay,
 by_project: byProject,
 });
 } catch (err) {
 if (err instanceof Error) return errorResponse(res, err.message, 400);
 return errorResponse(res, "Failed to fetch time summary", 500);
 }
 });

 return router;
}