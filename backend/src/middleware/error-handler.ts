import { Request, Response, NextFunction } from "express";

export function errorHandler(
 err: Error,
 req: Request,
 res: Response,
 next: NextFunction
): void {
 console.error(`[${new Date().toISOString()}] ${err.message}`, {
 stack: err.stack,
 path: req.path,
 method: req.method,
 });

 const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

 if (err.message.includes("JWT") || err.message.includes("token")) {
 res.status(401).json({ success: false, error: "Unauthorized" });
 return;
 }

 if (err.message.includes("violates foreign key constraint")) {
 res.status(400).json({ success: false, error: "Invalid reference. The specified resource does not exist." });
 return;
 }

 if (err.message.includes("duplicate key value violates unique constraint")) {
 res.status(409).json({ success: false, error: "Resource already exists" });
 return;
 }

 if (err.message.includes("check constraint")) {
 res.status(400).json({ success: false, error: "Invalid data provided" });
 return;
 }

 res.status(statusCode).json({
 success: false,
 error: process.env.NODE_ENV === "production" ? "Internal server error" : err.message,
 });
}

export function notFoundHandler(req: Request, res: Response): void {
 res.status(404).json({ success: false, error: `Route ${req.method} ${req.path} not found` });
}
