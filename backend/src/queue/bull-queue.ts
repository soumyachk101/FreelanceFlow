import { Queue, Job, JobOptions } from "bullmq";
import Redis from "ioredis";

export type AIJobName = "ai:insights" | "ai:categorize" | "ai:tax";

export interface BaseAIPayload {
 userId: string;
}

export interface InsightsJobData extends BaseAIPayload {
 monthsBack?: number;
}

export interface CategorizeJobData extends BaseAIPayload {
 expense_ids: string[];
}

export interface TaxJobData extends BaseAIPayload {
 tax_year: number;
 country: string;
 marginal_rate?: number;
}

export type AIData =
 | { type: "ai:insights"; data: InsightsJobData }
 | { type: "ai:categorize"; data: CategorizeJobData }
 | { type: "ai:tax"; data: TaxJobData };

const connection = new Redis(process.env.REDIS_URL ?? {
 host: process.env.REDIS_HOST ?? "localhost",
 port: parseInt(process.env.REDIS_PORT ?? "6379", 10),
 password: process.env.REDIS_PASSWORD ?? undefined,
});

export const insightsQueue = new Queue<InsightsJobData>("ai:insights", {
 connection,
 defaultJobOptions: {
 attempts: 3,
 backoff: {
 type: "exponential",
 delay: 1000,
 },
 removeOnComplete: { count: 50 },
 removeOnFail: { count: 20 },
 } as JobOptions,
});

export const categorizeQueue = new Queue<CategorizeJobData>("ai:categorize", {
 connection,
 defaultJobOptions: {
 attempts: 3,
 backoff: {
 type: "exponential",
 delay: 500,
 },
 removeOnComplete: { count: 100 },
 removeOnFail: { count: 50 },
 } as JobOptions,
});

export const taxQueue = new Queue<TaxJobData>("ai:tax", {
 connection,
 defaultJobOptions: {
 attempts: 3,
 backoff: {
 type: "exponential",
 delay: 2000,
 },
 removeOnComplete: { count: 20 },
 removeOnFail: { count: 10 },
 } as JobOptions,
});

export function addAIJob<T extends AIData["type"]>(
 type: T,
 data: Extract<AIData, { type: T }>["data"],
 options?: JobOptions
): Promise<Job<Extract<AIData, { type: T }>["data"], unknown, T>> {
 const queues: Record<AIData["type"], Queue> = {
 "ai:insights": insightsQueue,
 "ai:categorize": categorizeQueue,
 "ai:tax": taxQueue,
 };
 const queue = queues[type];
 return queue.add(type, data, options);
}

export function closeQueues() {
 return Promise.all([
 insightsQueue.close(),
 categorizeQueue.close(),
 taxQueue.close(),
 connection.quit(),
 ]);
}
