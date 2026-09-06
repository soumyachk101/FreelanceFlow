import { SupabaseClient } from "@supabase/supabase-js";
import { CreateProjectInput, UpdateProjectInput, Project, ProjectFilter } from "../../types";
import { calculatePagination, paginatedResponse } from "../../utils/response";

export class ProjectService {
 constructor(private supabase: SupabaseClient) {}

 async create(userId: string, input: CreateProjectInput): Promise<Project> {
 const { data, error } = await this.supabase
 .from("projects")
 .insert({
 ...input,
 user_id: userId,
 total_hours: 0,
 total_billed: 0,
 })
 .select("*")
 .single();

 if (error) throw new Error(error.message);
 return data as Project;
 }

 async findAll(userId: string, filter: ProjectFilter): Promise<PaginatedResponse<Project>> {
 let query = this.supabase.from("projects").select("*", { count: "exact" }).eq("user_id", userId);

 if (filter.status) {
 query = query.eq("status", filter.status);
 }

 if (filter.client_name) {
 query = query.ilike("client_name", `%${filter.client_name}%`);
 }

 if (filter.start_date) {
 query = query.gte("start_date", filter.start_date);
 }

 if (filter.end_date) {
 query = query.lte("end_date", filter.end_date);
 }

 const { page, limit, offset, sort_by, sort_order } = calculatePagination(filter as Record<string, unknown>);
 query = query.order(sort_by, { ascending: sort_order === "asc" }).range(offset, offset + limit - 1);

 const { data, error, count } = await query;

 if (error) throw new Error(error.message);

 return {
 data: (data as Project[]) || [],
 total: count || 0,
 page,
 limit,
 total_pages: Math.ceil((count || 0) / limit),
 };
 }

 async findById(userId: string, projectId: string): Promise<Project> {
 const { data, error } = await this.supabase
 .from("projects")
 .select("*")
 .eq("user_id", userId)
 .eq("id", projectId)
 .single();

 if (error) throw new Error(error.message || "Project not found");
 return data as Project;
 }

 async update(userId: string, projectId: string, input: UpdateProjectInput): Promise<Project> {
 const { data, error } = await this.supabase
 .from("projects")
 .update(input)
 .eq("user_id", userId)
 .eq("id", projectId)
 .select("*")
 .single();

 if (error) throw new Error(error.message || "Project not found");
 return data as Project;
 }

 async delete(userId: string, projectId: string): Promise<void> {
 const { error } = await this.supabase
 .from("projects")
 .delete()
 .eq("user_id", userId)
 .eq("id", projectId);

 if (error) throw new Error(error.message || "Project not found");
 }

 async getStats(userId: string, projectId: string): Promise<{
 total_hours: number;
 total_billed: number;
 time_entries_count: number;
 invoices_count: number;
 expenses_count: number;
 }> {
 const { data: timeEntries } = await this.supabase
 .from("time_entries")
 .select("duration_minutes, is_billable, hourly_rate")
 .eq("project_id", projectId)
 .eq("user_id", userId);

 const { data: invoices } = await this.supabase
 .from("invoices")
 .select("total, status")
 .eq("project_id", projectId)
 .eq("user_id", userId);

 const { data: expenses } = await this.supabase
 .from("expenses")
 .select("amount")
 .eq("project_id", projectId)
 .eq("user_id", userId);

 const totalHours = timeEntries?.reduce((sum, entry) => sum + entry.duration_minutes, 0) || 0;
 const totalBilled = invoices?.reduce((sum, invoice) => sum + invoice.total, 0) || 0;

 return {
 total_hours: totalHours / 60,
 total_billed,
 time_entries_count: timeEntries?.length || 0,
 invoices_count: invoices?.length || 0,
 expenses_count: expenses?.length || 0,
 };
 }

 async updateProjectTotals(projectId: string): Promise<void> {
 const { data: timeEntries } = await this.supabase
 .from("time_entries")
 .select("duration_minutes, is_billable")
 .eq("project_id", projectId);

 const totalMinutes = timeEntries?.reduce((sum, entry) => sum + entry.duration_minutes, 0) || 0;

 await this.supabase
 .from("projects")
 .update({ total_hours: totalMinutes / 60 })
 .eq("id", projectId);
 }
}
