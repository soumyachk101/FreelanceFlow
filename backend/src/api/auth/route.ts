import { Router } from "express";
import { z } from "zod";
import { SupabaseClient } from "@supabase/supabase-js";
import { signupSchema } from "../../utils/validators";
import { successResponse, errorResponse } from "../../utils/response";
import { createError } from "../../middleware/error-handler";

export function createAuthRoutes(supabase: SupabaseClient): Router {
 const router = Router();

 router.post("/signup", async (req, res) => {
 try {
 const input = signupSchema.parse(req.body);

 const { data, error } = await supabase.auth.signUp({
 email: input.email,
 password: input.password,
 options: {
 data: {
 full_name: input.full_name,
 company_name: input.company_name,
 tax_id: input.tax_id,
 },
 },
 });

 if (error) {
 if (error.message.includes("already registered")) {
 return errorResponse(res, "Email already registered", 409);
 }
 throw createError(error.message, 400);
 }

 return successResponse(res, {
 user: {
 id: data.user?.id,
 email: data.user?.email,
 },
 session: data.session,
 message: "Account created successfully",
 });
 } catch (err) {
 if (err instanceof z.ZodError) {
 return errorResponse(res, "Validation failed", 400, err.errors);
 }
 return errorResponse(res, "Signup failed", 500, err);
 }
 });

 router.post("/login", async (req, res) => {
 try {
 const { email, password } = req.body;

 if (!email || !password) {
 return errorResponse(res, "Email and password are required", 400);
 }

 const { data, error } = await supabase.auth.signInWithPassword({
 email,
 password,
 });

 if (error) {
 return errorResponse(res, "Invalid email or password", 401);
 }

 return successResponse(res, {
 user: {
 id: data.user.id,
 email: data.user.email,
 tier: data.user.user_metadata?.subscription_tier || "free",
 },
 session: {
 access_token: data.session.access_token,
 refresh_token: data.session.refresh_token,
 expires_in: data.session.expires_in,
 },
 });
 } catch (err) {
 return errorResponse(res, "Login failed", 500);
 }
 });

 router.post("/session", async (req, res) => {
 try {
 const { refresh_token } = req.body;

 if (!refresh_token) {
 return errorResponse(res, "Refresh token is required", 400);
 }

 const { data, error } = await supabase.auth.refreshSession({
 refresh_token,
 });

 if (error) {
 return errorResponse(res, "Invalid refresh token", 401);
 }

 return successResponse(res, {
 session: {
 access_token: data.session.access_token,
 refresh_token: data.session.refresh_token,
 expires_in: data.session.expires_in,
 },
 });
 } catch (err) {
 return errorResponse(res, "Session refresh failed", 500);
 }
 });

 router.post("/logout", async (req, res) => {
 try {
 await supabase.auth.signOut();
 return successResponse(res, { message: "Logged out successfully" });
 } catch {
 return successResponse(res, { message: "Logged out successfully" });
 }
 });

 router.get("/me", async (req, res) => {
 try {
 const authHeader = req.headers.authorization;
 if (!authHeader?.startsWith("Bearer ")) {
 return errorResponse(res, "Missing authorization header", 401);
 }

 const token = authHeader.substring(7);
 const { data, error } = await supabase.auth.getUser(token);

 if (error || !data.user) {
 return errorResponse(res, "Invalid or expired token", 401);
 }

 return successResponse(res, {
 id: data.user.id,
 email: data.user.email,
 full_name: data.user.user_metadata?.full_name,
 company_name: data.user.user_metadata?.company_name,
 tier: data.user.user_metadata?.subscription_tier || "free",
 created_at: data.user.created_at,
 });
 } catch {
 return errorResponse(res, "Failed to fetch user", 500);
 }
 });

 return router;
}