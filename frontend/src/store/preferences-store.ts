import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Preferences {
 currency: string;
 locale: string;
 theme: "light" | "dark" | "system";
 notifications: {
 email: boolean;
 push: boolean;
 invoiceReminders: boolean;
 weeklyReports: boolean;
 };
 sidebarCollapsed: boolean;
}

interface PreferencesState {
 preferences: Preferences;
 setCurrency: (currency: string) => void;
 setLocale: (locale: string) => void;
 setTheme: (theme: "light" | "dark" | "system") => void;
 updateNotifications: (notifications: Partial<Preferences["notifications"]>) => void;
 toggleSidebar: () => void;
 resetPreferences: () => void;
}

const defaultPreferences: Preferences = {
 currency: "USD",
 locale: "en-US",
 theme: "system",
 notifications: {
 email: true,
 push: true,
 invoiceReminders: true,
 weeklyReports: false,
 },
 sidebarCollapsed: false,
};

export const usePreferencesStore = create<PreferencesState>()(
 persist(
 (set) => ({
 preferences: defaultPreferences,

 setCurrency: (currency) =>
 set((state) => ({
 preferences: { ...state.preferences, currency },
 })),

 setLocale: (locale) =>
 set((state) => ({
 preferences: { ...state.preferences, locale },
 })),

 setTheme: (theme) =>
 set((state) => ({
 preferences: { ...state.preferences, theme },
 })),

 updateNotifications: (notifications) =>
 set((state) => ({
 preferences: {
 ...state.preferences,
 notifications: { ...state.preferences.notifications, ...notifications },
 },
 })),

 toggleSidebar: () =>
 set((state) => ({
 preferences: {
 ...state.preferences,
 sidebarCollapsed: !state.preferences.sidebarCollapsed,
 },
 })),

 resetPreferences: () =>
 set({ preferences: defaultPreferences }),
 }),
 {
 name: "preferences-storage",
 }
 )
);
