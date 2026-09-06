import { SupabaseClient } from "@supabase/supabase-js";
import { Request, Response, NextFunction } from "express";

export interface AuthenticatedRequest extends Request {
 user?: {
 id: string;
 email: string;
 full_name: string;
 };
 supabase?: SupabaseClient;
}

export function authMiddleware(
 req: AuthenticatedRequest,
 res: Response,
 next: NextFunction
): void {
 const authHeader = req.headers.authorization;

 if (!authHeader || !authHeader.startsWith("Bearer ")) {
 res.status(401).json({ success: false, error: "Missing or invalid authorization token" });
 return;
 }

 const token = authHeader.split(" ")[1];

 req.supabase = req.app.get("supabase") as SupabaseClient;

 const {
 data: { user },
 error,
 } = req.supabase.auth.getUser(token);

 if (error || !user) {
 res.status(401).json({ success: false, error: "Invalid or expired token" });
 return;
 }

 req.user = {
 id: user.id,
 email: user.email!,
 full_name: (user.user_metadata?.full_name as string) || user.email!.split("@")[0],
 };

 next();
}
