import { Request, Response, NextFunction } from "express";

const rateLimitMap = new Map<
 string,
 { count: number; resetTime: number }[]
>();

const WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS || "60000");
const MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100");

export function rateLimitMiddleware(
 req: Request,
 res: Response,
 next: NextFunction
): void {
 const clientId = req.ip || req.socket.remoteAddress || "unknown";
 const now = Date.now();

 if (!rateLimitMap.has(clientId)) {
 rateLimitMap.set(clientId, []);
 }

 const requests = rateLimitMap.get(clientId)!;

 const validRequests = requests.filter((r) => now - r.resetTime < WINDOW_MS);
 rateLimitMap.set(clientId, validRequests);

 if (validRequests.length >= MAX_REQUESTS) {
 res.set("Retry-After", Math.ceil((validRequests[0].resetTime + WINDOW_MS - now) / 1000).toString());
 res.status(429).json({
 success: false,
 error: "Too many requests. Please try again later.",
 retry_after: Math.ceil((validRequests[0].resetTime + WINDOW_MS - now) / 1000),
 });
 return;
 }

 validRequests.push({ count: 1, resetTime: now });
 next();
}

export function authRateLimitMiddleware(
 req: Request,
 res: Response,
 next: NextFunction
): void {
 const clientId = req.ip || req.socket.remoteAddress || "unknown";
 const now = Date.now();

 if (!rateLimitMap.has(clientId)) {
 rateLimitMap.set(clientId, []);
 }

 const requests = rateLimitMap.get(clientId)!;
 const validRequests = requests.filter((r) => now - r.resetTime < WINDOW_MS);
 rateLimitMap.set(clientId, validRequests);

 const AUTH_MAX_REQUESTS = 10;

 if (validRequests.length >= AUTH_MAX_REQUESTS) {
 res.set("Retry-After", Math.ceil((validRequests[0].resetTime + WINDOW_MS - now) / 1000).toString());
 res.status(429).json({
 success: false,
 error: "Too many authentication attempts. Please try again later.",
 });
 return;
 }

 validRequests.push({ count: 1, resetTime: now });
 next();
}

setInterval(
 () => {
 const now = Date.now();
 for (const [clientId, requests] of rateLimitMap.entries()) {
 const validRequests = requests.filter((r) => now - r.resetTime < WINDOW_MS);
 if (validRequests.length === 0) {
 rateLimitMap.delete(clientId);
 }
 }
 },
 60000
);
