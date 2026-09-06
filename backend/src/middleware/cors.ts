import cors from "cors";
import { Express } from "express";

export function corsMiddleware(app: Express): void {
 const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000").split(",");

 app.use(
 cors({
 origin: (origin, callback) => {
 if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV === "development") {
 callback(null, true);
 } else {
 callback(new Error("Not allowed by CORS"));
 }
 },
 credentials: true,
 methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
 allowedHeaders: ["Content-Type", "Authorization"],
 maxAge: 86400,
 })
 );
}
