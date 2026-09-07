import { create } from "zustand";

type ToastType = "success" | "error" | "warning" | "info";

interface Toast {
 id: string;
 type: ToastType;
 title: string;
 message?: string;
 duration?: number;
}

interface UIState {
 sidebarCollapsed: boolean;
 globalLoading: boolean;
 toasts: Toast[];
 modals: Record<string, boolean>;

 toggleSidebar: () => void;
 setSidebarCollapsed: (collapsed: boolean) => void;
 setGlobalLoading: (loading: boolean) => void;
 addToast: (toast: Omit<Toast, "id">) => void;
 removeToast: (id: string) => void;
 openModal: (name: string) => void;
 closeModal: (name: string) => void;
 closeAllModals: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
 sidebarCollapsed: false,
 globalLoading: false,
 toasts: [],
 modals: {},

 toggleSidebar: () =>
 set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

 setSidebarCollapsed: (collapsed) =>
 set({ sidebarCollapsed: collapsed }),

 setGlobalLoading: (loading) =>
 set({ globalLoading: loading }),

 addToast: (toast) =>
 set((state) => ({
 toasts: [
 ...state.toasts,
 {
 ...toast,
 id: Math.random().toString(36).substring(7),
 },
 ],
 })),

 removeToast: (id) =>
 set((state) => ({
 toasts: state.toasts.filter((t) => t.id !== id),
 })),

 openModal: (name) =>
 set((state) => ({ modals: { ...state.modals, [name]: true } })),

 closeModal: (name) =>
 set((state) => ({ modals: { ...state.modals, [name]: false } })),

 closeAllModals: () =>
 set({ modals: {} }),
}));
