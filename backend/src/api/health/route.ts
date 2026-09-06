import { Router } from "express";
import { SupabaseClient } from "@supabase/supabase-js";

export function createHealthRoute(supabase: SupabaseClient): Router {
 const router = Router();

 router.get("/", async (_req, res) => {
 const startTime = Date.now();
 const checks: Record<string, { status: string; latency_ms?: number; error?: string }> = {};

 try {
 const { error } = await supabase.from("users").select("count").limit(1).single();
 checks.database = {
 status: error && error.code !== "PGRST116" ? "unhealthy" : "healthy",
 latency_ms: Date.now() - startTime,
 };
 } catch (err) {
 checks.database = {
 status: "unhealthy",
 error: err instanceof Error ? err.message : "Unknown error",
 };
 }

 const overallHealthy = Object.values(checks).every(c => c.status === "healthy");

 res.status(overallHealthy ? 200 : 503).json({
 status: overallHealthy ? "healthy" : "degraded",
 service: "freelanceflow-backend",
 timestamp: new Date().toISOString(),
 version: process.env.npm_package_version || "1.0.0",
 uptime_seconds: Math.floor(process.uptime()),
 checks,
 });
 });

 return router;
}