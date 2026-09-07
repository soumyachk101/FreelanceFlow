import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ProjectStatus = "active" | "completed" | "on_hold" | "cancelled";
export type ViewMode = "grid" | "list";

interface ProjectsState {
 selectedProjectId: string | null;
 viewMode: ViewMode;
 filters: {
 search: string;
 status: ProjectStatus | "all";
 clientId: string | "all";
 };

 setSelectedProjectId: (id: string | null) => void;
 setViewMode: (mode: ViewMode) => void;
 setFilters: (filters: Partial<ProjectsState["filters"]>) => void;
 resetFilters: () => void;
}

const defaultFilters = {
 search: "",
 status: "all" as ProjectStatus | "all",
 clientId: "all" as string | "all",
};

export const useProjectsStore = create<ProjectsState>()(
 persist(
 (set) => ({
 selectedProjectId: null,
 viewMode: "grid",
 filters: defaultFilters,

 setSelectedProjectId: (id) =>
 set({ selectedProjectId: id }),

 setViewMode: (mode) =>
 set({ viewMode: mode }),

 setFilters: (newFilters) =>
 set((state) => ({
 filters: { ...state.filters, ...newFilters },
 })),

 resetFilters: () =>
 set({ filters: defaultFilters }),
 }),
 {
 name: "projects-storage",
 }
 )
);
