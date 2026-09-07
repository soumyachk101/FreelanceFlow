import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
 log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export async function connectDb(): Promise<void> {
 await prisma.$connect();
}

export async function disconnectDb(): Promise<void> {
 await prisma.$disconnect();
}

export { prisma };
