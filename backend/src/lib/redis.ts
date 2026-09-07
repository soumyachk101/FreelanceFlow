import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
export const redis = new Redis(redisUrl, {
 maxRetriesPerRequest: 3,
 retryStrategy: (times) => {
 if (times > 3) return null;
 return Math.min(times * 200, 1000);
 },
});

redis.on('connect', () => {
 console.log('Redis connected');
});

redis.on('error', (err) => {
 console.error('Redis error:', err);
});

export async function getCached<T>(key: string): Promise<T | null> {
 try {
 const value = await redis.get(key);
 if (value) {
 return JSON.parse(value) as T;
 }
 } catch {
 // ignore cache errors
 }
 return null;
}

export async function setCached<T>(
 key: string,
 value: T,
 ttlSeconds: number = 300
): Promise<void> {
 try {
 await redis.setex(key, ttlSeconds, JSON.stringify(value));
 } catch {
 // ignore cache errors
 }
}

export async function deleteCached(key: string): Promise<void> {
 try {
 await redis.del(key);
 } catch {
 // ignore cache errors
 }
}

export async function invalidatePattern(pattern: string): Promise<void> {
 try {
 const keys = await redis.keys(pattern);
 if (keys.length > 0) {
 await redis.del(...keys);
 }
 } catch {
 // ignore cache errors
 }
}
