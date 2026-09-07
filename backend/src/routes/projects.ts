import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { invalidatePattern } from '../../lib/redis';
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from '../../lib/response';
import { authMiddleware, type AuthenticatedRequest } from '../../middlewares/auth';

const projectRoutes: FastifyPluginAsync = async (fastify) => {
 fastify.addHook('onRequest', authMiddleware);

 const createSchema = z.object({
 name: z.string().min(1).max(255),
 description: z.string().optional(),
 clientId: z.string().optional(),
 status: z.enum(['active', 'completed', 'on_hold', 'archived']).optional(),
 budget: z.number().positive().optional(),
 currency: z.string().optional(),
 hourlyRate: z.number().positive().optional(),
 startDate: z.string().optional(),
 endDate: z.string().optional(),
 });

 const updateSchema = createSchema.partial();

 fastify.get('/', async (request: AuthenticatedRequest, reply) => {
 try {
 if (!request.user) return errorResponse(reply, 'Unauthorized', 401);
 const { page, limit } = getPaginationParams(request);
 const query = request.query as { status?: string; search?: string };

 const where: Record<string, unknown> = { profileId: request.user.userId };
 if (query.status) where.status = query.status;
 if (query.search) {
 where.name = { contains: query.search, mode: 'insensitive' };
 }

 const [projects, total] = await Promise.all([
 prisma.project.findMany({
 where,
 skip: (page - 1) * limit,
 take: limit,
 orderBy: { createdAt: 'desc' },
 }),
 prisma.project.count({ where }),
 ]);

 return paginatedResponse(reply, projects, total, page, limit);
 } catch (error) {
 console.error('Get projects error:', error);
 return errorResponse(reply, 'Failed to fetch projects', 500);
 }
 });

 fastify.post('/', async (request: AuthenticatedRequest, reply) => {
 try {
 if (!request.user) return errorResponse(reply, 'Unauthorized', 401);
 const body = createSchema.parse(request.body);

 const project = await prisma.project.create({
 data: {
 profileId: request.user.userId,
 ...body,
 startDate: body.startDate ? new Date(body.startDate) : undefined,
 endDate: body.endDate ? new Date(body.endDate) : undefined,
 },
 });

 await invalidatePattern(`projects:${request.user.userId}:*`);
 return successResponse(reply, project, 201, 'Project created');
 } catch (error) {
 if (error instanceof z.ZodError) {
 return errorResponse(reply, `Validation error: ${error.errors.map((e) => e.message).join(', ')}`, 400);
 }
 console.error('Create project error:', error);
 return errorResponse(reply, 'Failed to create project', 500);
 }
 });

 fastify.get('/:id', async (request: AuthenticatedRequest, reply) => {
 try {
 if (!request.user) return errorResponse(reply, 'Unauthorized', 401);
 const { id } = request.params as { id: string };

 const project = await prisma.project.findFirst({
 where: { id, profileId: request.user.userId },
 });

 if (!project) return errorResponse(reply, 'Project not found', 404);
 return successResponse(reply, project);
 } catch (error) {
 console.error('Get project error:', error);
 return errorResponse(reply, 'Failed to fetch project', 500);
 }
 });

 fastify.patch('/:id', async (request: AuthenticatedRequest, reply) => {
 try {
 if (!request.user) return errorResponse(reply, 'Unauthorized', 401);
 const { id } = request.params as { id: string };
 const body = updateSchema.parse(request.body);

 const project = await prisma.project.findFirst({
 where: { id, profileId: request.user.userId },
 });

 if (!project) return errorResponse(reply, 'Project not found', 404);

 const updated = await prisma.project.update({
 where: { id },
 data: {
 ...body,
 startDate: body.startDate ? new Date(body.startDate) : undefined,
 endDate: body.endDate ? new Date(body.endDate) : undefined,
 },
 });

 await invalidatePattern(`projects:${request.user.userId}:*`);
 return successResponse(reply, updated);
 } catch (error) {
 if (error instanceof z.ZodError) {
 return errorResponse(reply, `Validation error: ${error.errors.map((e) => e.message).join(', ')}`, 400);
 }
 console.error('Update project error:', error);
 return errorResponse(reply, 'Failed to update project', 500);
 }
 });

 fastify.delete('/:id', async (request: AuthenticatedRequest, reply) => {
 try {
 if (!request.user) return errorResponse(reply, 'Unauthorized', 401);
 const { id } = request.params as { id: string };

 const project = await prisma.project.findFirst({
 where: { id, profileId: request.user.userId },
 });

 if (!project) return errorResponse(reply, 'Project not found', 404);

 await prisma.project.delete({ where: { id } });
 await invalidatePattern(`projects:${request.user.userId}:*`);
 return successResponse(reply, { message: 'Project deleted' });
 } catch (error) {
 console.error('Delete project error:', error);
 return errorResponse(reply, 'Failed to delete project', 500);
 }
 });

 fastify.get('/:id/profitability', async (request: AuthenticatedRequest, reply) => {
 try {
 if (!request.user) return errorResponse(reply, 'Unauthorized', 401);
 const { id } = request.params as { id: string };

 const project = await prisma.project.findFirst({
 where: { id, profileId: request.user.userId },
 include: {
 invoices: { where: { status: 'paid' } },
 timeEntries: { select: { startTime: true, endTime: true, duration: true, hourlyRate: true } },
 },
 });

 if (!project) return errorResponse(reply, 'Project not found', 404);

 const revenue = project.invoices.reduce((sum, inv) => sum + inv.total, 0);
 let cost = 0;
 let hoursLogged = 0;

 for (const entry of project.timeEntries) {
 const hours = entry.duration ? entry.duration / 60 : 0;
 hoursLogged += hours;
 const rate = entry.hourlyRate || project.hourlyRate || 0;
 cost += hours * rate;
 }

 const profit = revenue - cost;
 const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

 return successResponse(reply, {
 projectId: project.id,
 projectName: project.name,
 revenue,
 cost,
 profit,
 margin,
 hoursLogged,
 billableAmount: revenue,
 });
 } catch (error) {
 console.error('Get profitability error:', error);
 return errorResponse(reply, 'Failed to fetch profitability', 500);
 }
 });
};

export default projectRoutes;
