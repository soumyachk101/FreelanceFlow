import { SupabaseClient } from "@supabase/supabase-js";
import { CreateTimeEntryInput, UpdateTimeEntryInput, TimeEntry, TimeEntrySummary, TimeEntryFilter } from "../../types";
import { calculatePagination, paginatedResponse } from "../../utils/response";

export class TimeEntryService {
 constructor(private supabase: SupabaseClient) {}

 async create(userId: string, input: CreateTimeEntryInput): Promise<TimeEntry> {
 let durationMinutes = input.duration_minutes || 0;

 if (input.start_time && input.end_time) {
 durationMinutes = Math.round(
 (new Date(input.end_time).getTime() - new Date(input.start_time).getTime()) / 60000
 );
 }

 if (durationMinutes <= 0 && !input.duration_minutes) {
 throw new Error("Duration must be positive");
 }

 const { data, error } = await this.supabase
 .from("time_entries")
 .insert({
 ...input,
 user_id: userId,
 duration_minutes: durationMinutes,
 end_time: input.end_time || null,
 })
 .select("*")
 .single();

 if (error) throw new Error(error.message);

 await this.updateProjectTotals(input.project_id);

 return data as TimeEntry;
 }

 async findAll(userId: string, filter: TimeEntryFilter): Promise<PaginatedResponse<TimeEntry>> {
 let query = this.supabase
 .from("time_entries")
 .select("*", { count: "exact" })
 .eq("user_id", userId)
 .order("start_time", { ascending: false });

 if (filter.project_id) {
 query = query.eq("project_id", filter.project_id);
 }

 if (filter.is_billable !== undefined) {
 query = query.eq("is_billable", filter.is_billable);
 }

 if (filter.tags && filter.tags.length > 0) {
 for (const tag of filter.tags) {
 query = query.contains("tags", [tag]);
 }
 }

 if (filter.start_date) {
 query = query.gte("start_time", filter.start_date);
 }

 if (filter.end_date) {
 query = query.lte("start_time", filter.end_date);
 }

 const { page, limit, offset } = calculatePagination(filter as Record<string, unknown>);
 query = query.range(offset, offset + limit - 1);

 const { data, error, count } = await query;

 if (error) throw new Error(error.message);

 return {
 data: (data as TimeEntry[]) || [],
 total: count || 0,
 page,
 limit,
 total_pages: Math.ceil((count || 0) / limit),
 };
 }

 async findById(userId: string, entryId: string): Promise<TimeEntry> {
 const { data, error } = await this.supabase
 .from("time_entries")
 .select("*")
 .eq("user_id", userId)
 .eq("id", entryId)
 .single();

 if (error) throw new Error(error.message || "Time entry not found");
 return data as TimeEntry;
 }

 async update(userId: string, entryId: string, input: UpdateTimeEntryInput): Promise<TimeEntry> {
 let durationMinutes = input.duration_minutes;

 if (input.start_time && input.end_time) {
 durationMinutes = Math.round(
 (new Date(input.end_time).getTime() - new Date(input.start_time).getTime()) / 60000
 );
 }

 const updates: Record<string, unknown> = { ...input };
 if (durationMinutes !== undefined) updates.duration_minutes = durationMinutes;
 if (updates.end_time === "") updates.end_time = null;

 const { data, error } = await this.supabase
 .from("time_entries")
 .update(updates)
 .eq("user_id", userId)
 .eq("id", entryId)
 .select("*")
 .single();

 if (error) throw new Error(error.message || "Time entry not found");

 const { data: entry } = await this.supabase
 .from("time_entries")
 .select("project_id")
 .eq("id", entryId)
 .single();

 if (entry) await this.updateProjectTotals(entry.project_id);

 return data as TimeEntry;
 }

 async delete(userId: string, entryId: string): Promise<void> {
 const { data: entry } = await this.supabase
 .from("time_entries")
 .select("project_id")
 .eq("id", entryId)
 .single();

 const { error } = await this.supabase
 .from("time_entries")
 .delete()
 .eq("user_id", userId)
 .eq("id", entryId);

 if (error) throw new Error(error.message || "Time entry not found");

 if (entry) await this.updateProjectTotals((entry as { project_id: string }).project_id);
 }

 async startTimer(userId: string, projectId: string, description?: string): Promise<TimeEntry> {
 const { data: activeEntry } = await this.supabase
 .from("time_entries")
 .select("*")
 .eq("user_id", userId)
 .is("end_time", null)
 .single();

 if (activeEntry) {
 await this.supabase
 .from("time_entries")
 .update({
 end_time: new Date().toISOString(),
 duration_minutes: Math.round(
 (Date.now() - new Date(activeEntry.start_time).getTime()) / 60000
 ),
 })
 .eq("id", activeEntry.id);
 }

 const { data, error } = await this.supabase
 .from("time_entries")
 .insert({
 user_id: userId,
 project_id: projectId,
 description: description || null,
 start_time: new Date().toISOString(),
 end_time: null,
 duration_minutes: 0,
 is_billable: true,
 tags: [],
 })
 .select("*")
 .single();

 if (error) throw new Error(error.message);
 return data as TimeEntry;
 }

 async stopTimer(userId: string): Promise<TimeEntry> {
 const { data: activeEntry, error: findError } = await this.supabase
 .from("time_entries")
 .select("*")
 .eq("user_id", userId)
 .is("end_time", null)
 .single();

 if (findError || !activeEntry) {
 throw new Error("No active timer found");
 }

 const durationMinutes = Math.round(
 (Date.now() - new Date(activeEntry.start_time).getTime()) / 60000
 );

 const { data, error } = await this.supabase
 .from("time_entries")
 .update({
 end_time: new Date().toISOString(),
 duration_minutes: durationMinutes,
 })
 .eq("id", activeEntry.id)
 .select("*")
 .single();

 if (error) throw new Error(error.message);

 await this.updateProjectTotals(activeEntry.project_id);

 return data as TimeEntry;
 }

 async getActiveTimer(userId: string): Promise<TimeEntry | null> {
 const { data, error } = await this.supabase
 .from("time_entries")
 .select("*")
 .eq("user_id", userId)
 .is("end_time", null)
 .single();

 if (error) return null;
 return data as TimeEntry;
 }

 async getSummary(userId: string, startDate?: string, endDate?: string): Promise<TimeEntrySummary> {
 let query = this.supabase.from("time_entries").select("*").eq("user_id", userId);

 if (startDate) {
 query = query.gte("start_time", startDate);
 }

 if (endDate) {
 query = query.lte("start_time", endDate);
 }

 const { data, error } = await query;

 if (error) throw new Error(error.message);

 const entries = (data as TimeEntry[]) || [];
 const totalMinutes = entries.reduce((sum, entry) => sum + entry.duration_minutes, 0);
 const billableMinutes = entries.filter((e) => e.is_billable).reduce((sum, e) => sum + e.duration_minutes, 0);

 const byProject: Record<string, { hours: number; entries: number }> = {};
 const byDate: Record<string, number> = {};

 for (const entry of entries) {
 byProject[entry.project_id] = byProject[entry.project_id] || { hours: 0, entries: 0 };
 byProject[entry.project_id].hours += entry.duration_minutes;
 byProject[entry.project_id].entries += 1;

 const date = new Date(entry.start_time).toISOString().split("T")[0];
 byDate[date] = (byDate[date] || 0) + entry.duration_minutes;
 }

 return {
 total_hours: totalMinutes / 60,
 billable_hours: billableMinutes / 60,
 non_billable_hours: (totalMinutes - billableMinutes) / 60,
 total_entries: entries.length,
 by_project: byProject,
 by_date: byDate,
 };
 }

 private async updateProjectTotals(projectId: string): Promise<void> {
 const { data: entries } = await this.supabase
 .from("time_entries")
 .select("duration_minutes")
 .eq("project_id", projectId);

 const totalMinutes = entries?.reduce((sum, entry) => sum + entry.duration_minutes, 0) || 0;

 await this.supabase
 .from("projects")
 .update({ total_hours: totalMinutes / 60 })
 .eq("id", projectId);
 }
}
