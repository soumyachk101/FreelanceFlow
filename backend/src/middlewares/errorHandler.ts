import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

export async function errorHandler(
 error: FastifyError,
 request: FastifyRequest,
 reply: FastifyReply
): Promise<void> {
 request.log.error(error);

 let statusCode = 500;
 let errorMessage = 'Internal server error';
 let details: unknown;

 if (error instanceof ZodError) {
 statusCode = 400;
 errorMessage = 'Validation error';
 details = error.errors.map((e) => ({
 path: e.path.join('.'),
 message: e.message,
 }));
 } else if (error.statusCode) {
 statusCode = error.statusCode;
 errorMessage = error.message;
 details = (error as FastifyError & { validation?: unknown }).validation;
 } else if (error.code === 'P2002') {
 statusCode = 409;
 errorMessage = 'Resource already exists';
 } else if (error.code === 'P2025') {
 statusCode = 404;
 errorMessage = 'Resource not found';
 } else if (error.code === 'P2003') {
 statusCode = 400;
 errorMessage = 'Foreign key constraint failed';
 } else {
 details = undefined;
 }

 const response: Record<string, unknown> = {
 success: false,
 error: errorMessage,
 };

 if (details) {
 response.details = details;
 }

 if (process.env.NODE_ENV === 'development' && error.stack) {
 response.stack = error.stack.split('\n');
 }

 await reply.status(statusCode).send(response);
}
