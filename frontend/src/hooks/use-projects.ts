import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import type { ProjectInput } from "@/lib/validators";
import type { ProjectStatus } from "@/store/projects-store";

export interface Project {
 id: string;
 name: string;
 clientId: string;
 client: string;
 description?: string;
 status: ProjectStatus;
 budget?: number;
 hourlyRate?: number;
 currency: string;
 startDate?: string;
 endDate?: string;
 totalInvoiced: number;
 totalPaid: number;
 progress: number;
 createdAt: string;
 updatedAt: string;
}

export function useProjects(filters?: { status?: string; search?: string; clientId?: string }) {
 return useQuery({
 queryKey: ["projects", filters],
 queryFn: async (): Promise<Project[]> => {
 const params = new URLSearchParams();
 if (filters?.status) params.set("status", filters.status);
 if (filters?.search) params.set("search", filters.search);
 if (filters?.clientId) params.set("clientId", filters.clientId);

 const { data } = await apiClient.get(`/projects?${params}`);
 return data;
 },
 });
}

export function useProject(id: string) {
 return useQuery({
 queryKey: ["projects", id],
 queryFn: async (): Promise<Project> => {
 const { data } = await apiClient.get(`/projects/${id}`);
 return data;
 },
 enabled: !!id,
 });
}

export function useCreateProject() {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (input: ProjectInput): Promise<Project> => {
 const { data } = await apiClient.post("/projects", input);
 return data;
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["projects"] });
 },
 });
}

export function useUpdateProject(id: string) {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (input: Partial<ProjectInput>): Promise<Project> => {
 const { data } = await apiClient.put(`/projects/${id}`, input);
 return data;
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["projects"] });
 queryClient.invalidateQueries({ queryKey: ["projects", id] });
 },
 });
}

export function useDeleteProject(id: string) {
 const queryClient = useQueryClient();

 return useMutation({
 mutationFn: async (): Promise<void> => {
 await apiClient.delete(`/projects/${id}`);
 },
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["projects"] });
 },
 });
}

export function useProjectProfitability(projectId: string) {
 return useQuery({
 queryKey: ["projects", projectId, "profitability"],
 queryFn: async () => {
 const { data } = await apiClient.get(`/projects/${projectId}/profitability`);
 return data;
 },
 enabled: !!projectId,
 });
}

export function useProjectTimeEntries(projectId: string) {
 return useQuery({
 queryKey: ["projects", projectId, "time-entries"],
 queryFn: async () => {
 const { data } = await apiClient.get(`/projects/${projectId}/time-entries`);
 return data;
 },
 enabled: !!projectId,
 });
}
