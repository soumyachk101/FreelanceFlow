import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
 id: string;
 email: string;
 fullName: string;
 avatarUrl?: string;
}

interface AuthState {
 user: User | null;
 isAuthenticated: boolean;
 isLoading: boolean;
 setUser: (user: User | null) => void;
 login: (email: string, password: string) => Promise<void>;
 signup: (email: string, password: string, fullName: string) => Promise<void>;
 logout: () => void;
}

export const useAuthStore = create<AuthState>()(
 persist(
 (set) => ({
 user: null,
 isAuthenticated: false,
 isLoading: false,

 setUser: (user) =>
 set({
 user,
 isAuthenticated: !!user,
 }),

 login: async (email: string, password: string) => {
 set({ isLoading: true });
 try {
 const response = await fetch("/api/auth/login", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ email, password }),
 });

 if (!response.ok) {
 const error = await response.json();
 throw new Error(error.message || "Login failed");
 }

 const data = await response.json();
 set({
 user: data.user,
 isAuthenticated: true,
 isLoading: false,
 });
 } catch (error) {
 set({ isLoading: false });
 throw error;
 }
 },

 signup: async (email: string, password: string, fullName: string) => {
 set({ isLoading: true });
 try {
 const response = await fetch("/api/auth/signup", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ email, password, fullName }),
 });

 if (!response.ok) {
 const error = await response.json();
 throw new Error(error.message || "Signup failed");
 }

 const data = await response.json();
 set({
 user: data.user,
 isAuthenticated: true,
 isLoading: false,
 });
 } catch (error) {
 set({ isLoading: false });
 throw error;
 }
 },

 logout: () => {
 set({
 user: null,
 isAuthenticated: false,
 isLoading: false,
 });
 },
 }),
 {
 name: "auth-storage",
 }
 )
);
