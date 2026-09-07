import type { FastifyRequest, FastifyReply } from 'fastify';
import { verifySupabaseToken } from '../lib/auth';

export interface AuthenticatedRequest extends FastifyRequest {
 user?: {
 userId: string;
 email: string;
 };
}

export async function authMiddleware(
 request: AuthenticatedRequest,
 reply: FastifyReply
): Promise<void> {
 const authHeader = request.headers.authorization;

 if (!authHeader || !authHeader.startsWith('Bearer ')) {
 await reply.status(401).send({
 success: false,
 error: 'Unauthorized - missing or invalid token',
 });
 return;
 }

 const token = authHeader.substring(7);
 const user = verifySupabaseToken(token);

 if (!user) {
 await reply.status(401).send({
 success: false,
 error: 'Unauthorized - invalid token',
 });
 return;
 }

 request.user = {
 userId: user.id,
 email: user.email,
 };
}
