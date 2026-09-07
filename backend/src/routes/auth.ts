import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { verifySupabaseToken, getProfileByUserId } from '../../lib/auth';
import { successResponse, errorResponse } from '../../lib/response';
import { sendWelcomeEmail } from '../../services/email.service';
import { authMiddleware, type AuthenticatedRequest } from '../../middlewares/auth';

const authRoutes: FastifyPluginAsync = async (fastify) => {
 fastify.addHook('onRequest', authMiddleware);

 const signupSchema = z.object({
 email: z.string().email(),
 password: z.string().min(8),
 firstName: z.string().optional(),
 lastName: z.string().optional(),
 });

 const loginSchema = z.object({
 email: z.string().email(),
 password: z.string(),
 });

 fastify.post('/signup', async (request, reply) => {
 try {
 const body = signupSchema.parse(request.body);

 const existingUser = await prisma.profile.findFirst({
 where: { email: body.email },
 });

 if (existingUser) {
 return errorResponse(reply, 'User already exists with this email', 409);
 }

 const profile = await prisma.profile.create({
 data: {
 userId: `temp-${Date.now()}`,
 email: body.email,
 firstName: body.firstName,
 lastName: body.lastName,
 plan: 'free',
 },
 });

 await sendWelcomeEmail(body.email, body.firstName || '');

 return successResponse(reply, {
 id: profile.id,
 email: profile.email,
 firstName: profile.firstName,
 lastName: profile.lastName,
 plan: profile.plan,
 }, 201, 'Account created successfully');
 } catch (error) {
 if (error instanceof z.ZodError) {
 return errorResponse(reply, `Validation error: ${error.errors.map((e) => e.message).join(', ')}`, 400);
 }
 console.error('Signup error:', error);
 return errorResponse(reply, 'Failed to create account', 500);
 }
 });

 fastify.post('/login', async (request, reply) => {
 try {
 const body = loginSchema.parse(request.body);

 const profile = await prisma.profile.findFirst({
 where: { email: body.email },
 });

 if (!profile) {
 return errorResponse(reply, 'Invalid email or password', 401);
 }

 return successResponse(reply, {
 userId: profile.userId,
 email: profile.email,
 firstName: profile.firstName,
 lastName: profile.lastName,
 plan: profile.plan,
 }, 200, 'Login successful');
 } catch (error) {
 if (error instanceof z.ZodError) {
 return errorResponse(reply, `Validation error: ${error.errors.map((e) => e.message).join(', ')}`, 400);
 }
 console.error('Login error:', error);
 return errorResponse(reply, 'Login failed', 500);
 }
 });

 fastify.get('/session', async (request: AuthenticatedRequest, reply) => {
 try {
 if (!request.user) {
 return errorResponse(reply, 'Unauthorized', 401);
 }

 const profile = await getProfileByUserId(request.user.userId);

 if (!profile) {
 return errorResponse(reply, 'Profile not found', 404);
 }

 return successResponse(reply, {
 userId: profile.userId,
 email: profile.email,
 firstName: profile.firstName,
 lastName: profile.lastName,
 plan: profile.plan,
 });
 } catch (error) {
 console.error('Session error:', error);
 return errorResponse(reply, 'Failed to get session', 500);
 }
 });

 fastify.get('/me', async (request: AuthenticatedRequest, reply) => {
 try {
 if (!request.user) {
 return errorResponse(reply, 'Unauthorized', 401);
 }

 const profile = await prisma.profile.findFirst({
 where: { userId: request.user.userId },
 });

 if (!profile) {
 return errorResponse(reply, 'Profile not found', 404);
 }

 return successResponse(reply, {
 id: profile.id,
 userId: profile.userId,
 email: profile.email,
 firstName: profile.firstName,
 lastName: profile.lastName,
 company: profile.company,
 phone: profile.phone,
 address: profile.address,
 city: profile.city,
 state: profile.state,
 zipCode: profile.zipCode,
 country: profile.country,
 currency: profile.currency,
 timezone: profile.timezone,
 avatarUrl: profile.avatarUrl,
 plan: profile.plan,
 createdAt: profile.createdAt,
 updatedAt: profile.updatedAt,
 });
 } catch (error) {
 console.error('Profile error:', error);
 return errorResponse(reply, 'Failed to get profile', 500);
 }
 });

 fastify.post('/profile', async (request: AuthenticatedRequest, reply) => {
 try {
 if (!request.user) {
 return errorResponse(reply, 'Unauthorized', 401);
 }

 const updateSchema = z.object({
 firstName: z.string().optional(),
 lastName: z.string().optional(),
 company: z.string().optional(),
 phone: z.string().optional(),
 address: z.string().optional(),
 city: z.string().optional(),
 state: z.string().optional(),
 zipCode: z.string().optional(),
 country: z.string().optional(),
 currency: z.string().optional(),
 timezone: z.string().optional(),
 avatarUrl: z.string().optional(),
 });

 const updates = updateSchema.parse(request.body);

 const profile = await prisma.profile.update({
 where: { userId: request.user.userId },
 data: updates,
 });

 return successResponse(reply, {
 id: profile.id,
 userId: profile.userId,
 email: profile.email,
 firstName: profile.firstName,
 lastName: profile.lastName,
 company: profile.company,
 phone: profile.phone,
 address: profile.address,
 city: profile.city,
 state: profile.state,
 zipCode: profile.zipCode,
 country: profile.country,
 currency: profile.currency,
 timezone: profile.timezone,
 avatarUrl: profile.avatarUrl,
 plan: profile.plan,
 createdAt: profile.createdAt,
 updatedAt: profile.updatedAt,
 });
 } catch (error) {
 if (error instanceof z.ZodError) {
 return errorResponse(reply, `Validation error: ${error.errors.map((e) => e.message).join(', ')}`, 400);
 }
 console.error('Profile update error:', error);
 return errorResponse(reply, 'Failed to update profile', 500);
 }
 });

 fastify.get('/logout', async (request, reply) => {
 return successResponse(reply, { message: 'Logged out successfully' });
 });
};

export default authRoutes;
