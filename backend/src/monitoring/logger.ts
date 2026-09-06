import pino from "pino";

const isProduction = process.env.NODE_ENV === "production";

export const logger = pino({
 level: process.env.LOG_LEVEL ?? (isProduction ? "info" : "debug"),
 base: {
 service: "freelanceflow-backend",
 env: process.env.NODE_ENV ?? "development",
 pid: process.pid,
 },
 timestamp: pino.stdTimeFunctions.isoTime,
 redact: {
 paths: [
 "req.headers.authorization",
 "req.headers.cookie",
 "*.password",
 "*.token",
 "*.apiKey",
 "apiKey",
 ],
 censor: "[REDACTED]",
 },
 transport: isProduction
 ? undefined
 : {
 target: "pino-pretty",
 options: {
 colorize: true,
 translateTime: "SYS:HH:MM:ss",
 ignore: "pid,hostname,service,env",
 },
 },
});

export type Logger = typeof logger;

export function createChildLogger(context: Record<string, unknown>) {
 return logger.child(context);
}

export function logError(err: unknown, context?: Record<string, unknown>) {
 if (err instanceof Error) {
 logger.error({ err, ...context }, err.message);
 } else {
 logger.error({ err, ...context }, "Unknown error");
 }
}
