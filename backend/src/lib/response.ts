import { FastifyReply, FastifyRequest } from 'fastify';
import type { ApiResponse } from '../types';

export function successResponse<T>(
 reply: FastifyReply,
 data: T,
 statusCode: number = 200,
 message?: string
): FastifyReply {
 const response: ApiResponse<T> = {
 success: true,
 data,
 message,
 };
 return reply.status(statusCode).send(response);
}

export function errorResponse(
 reply: FastifyReply,
 error: string,
 statusCode: number = 400
): FastifyReply {
 const response: ApiResponse = {
 success: false,
 error,
 };
 return reply.status(statusCode).send(response);
}

export function paginatedResponse<T>(
 reply: FastifyReply,
 data: T[],
 total: number,
 page: number,
 limit: number
): FastifyReply {
 const totalPages = Math.ceil(total / limit);
 const response = {
 success: true,
 data,
 meta: { total, page, limit, totalPages },
 };
 return reply.status(200).send(response);
}

export function getPaginationParams(request: FastifyRequest): { page: number; limit: number } {
 const query = request.query as { page?: string; limit?: string };
 const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
 const limit = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10) || 20));
 return { page, limit };
}

export function buildWhereClause(
 profileId: string,
 filters: Record<string, unknown>
): Record<string, unknown> {
 const where: Record<string, unknown> = { profileId };

 for (const [key, value] of Object.entries(filters)) {
 if (value !== undefined && value !== null && value !== '') {
 where[key] = value;
 }
 }

 return where;
}
