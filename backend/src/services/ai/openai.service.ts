import OpenAI from "openai";

let client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
 if (!client) {
 const apiKey = process.env.OPENAI_API_KEY;
 if (!apiKey) {
 throw new Error("OPENAI_API_KEY is not configured");
 }
 client = new OpenAI({
 apiKey,
 timeout: 30000,
 maxRetries: 3,
 });
 }
 return client;
}

export interface ChatMessage {
 role: "system" | "user" | "assistant";
 content: string;
}

export interface CompletionOptions {
 model?: string;
 temperature?: number;
 maxTokens?: number;
 responseFormat?: "json_object" | "text";
}

export async function chatCompletion(
 messages: ChatMessage[],
 options: CompletionOptions = {}
): Promise<string> {
 const client = getOpenAIClient();
 const response = await client.chat.completions.create({
 model: options.model ?? process.env.OPENAI_MODEL ?? "gpt-4o-mini",
 messages,
 temperature: options.temperature ?? 0.3,
 max_tokens: options.maxTokens ?? 1500,
 response_format:
 options.responseFormat === "json_object" ? { type: "json_object" } : undefined,
 });
 return response.choices[0]?.message?.content ?? "";
}

export async function jsonCompletion<T = unknown>(
 messages: ChatMessage[],
 options: CompletionOptions = {}
): Promise<T> {
 const raw = await chatCompletion(messages, {
 ...options,
 responseFormat: "json_object",
 });
 try {
 return JSON.parse(raw) as T;
 } catch (err) {
 throw new Error(`Failed to parse OpenAI JSON response: ${(err as Error).message}`);
 }
}

export function withUsageLogging<T extends (...args: any[]) => Promise<any>>(fn: T): T {
 return (async (...args: any[]) => {
 const start = Date.now();
 try {
 const result = await fn(...args);
 const elapsed = Date.now() - start;
 console.log(`[openai] ${fn.name ?? "call"} succeeded in ${elapsed}ms`);
 return result;
 } catch (err) {
 const elapsed = Date.now() - start;
 console.error(`[openai] ${fn.name ?? "call"} failed in ${elapsed}ms:`, err);
 throw err;
 }
 }) as T;
}
