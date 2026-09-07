#!/usr/bin/env tsx
/**
 * FreelanceFlow - Database Seed Script
 *
 * Seeds the database with demo data for local development.
 *
 * Usage: npx tsx scripts/seed.ts
 *
 * WARNING: Only run against a development database.
 */

import { PrismaClient, Role, InvoiceStatus, ProjectStatus, PaymentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const DEMO_PASSWORD = "DemoPass123!";

async function hashPassword(password: string): Promise<string> {
 return bcrypt.hash(password, 12);
}

async function createUser(
 prisma: PrismaClient,
 email: string,
 name: string,
 role: Role,
 isDemo: boolean = false
): Promise<void> {
 const passwordHash = await hashPassword(DEMO_PASSWORD);
 await prisma.user.upsert({
 where: { email },
 update: {},
 create: {
 email,
 name,
 passwordHash,
 role,
 emailVerified: true,
 isDemo,
 },
 });
}

async function createClient(
 prisma: PrismaClient,
 name: string,
 email: string,
 userId: string
): Promise<void> {
 await prisma.client.upsert({
 where: { id: `demo-${name.toLowerCase().replace(/\s+/g, "-")}` },
 update: {},
 create: {
 id: `demo-${name.toLowerCase().replace(/\s+/g, "-")}`,
 userId,
 name,
 email,
 company: name + " Corp",
 phone: "+1-555-0100",
 address: "123 Main St, New York, NY 10001",
 },
 });
}

async function createProject(
 prisma: PrismaClient,
 data: {
 name: string;
 description: string;
 status: ProjectStatus;
 budget: number;
 hourlyRate: number;
 clientId: string;
 userId: string;
 }
): Promise<void> {
 await prisma.project.create({
 data: {
 name: data.name,
 description: data.description,
 status: data.status,
 budget: data.budget,
 hourlyRate: data.hourlyRate,
 clientId: data.clientId,
 userId: data.userId,
 startDate: new Date("2025-01-15"),
 dueDate: new Date("2025-06-30"),
 },
 });
}

async function createInvoice(
 prisma: PrismaClient,
 data: {
 projectId: string;
 clientId: string;
 userId: string;
 invoiceNumber: string;
 status: InvoiceStatus;
 subtotal: number;
 tax: number;
 dueDate: Date;
 }
): Promise<void> {
 await prisma.invoice.create({
 data: {
 invoiceNumber: data.invoiceNumber,
 status: data.status,
 subtotal: data.subtotal,
 tax: data.tax,
 total: data.subtotal + data.tax,
 currency: "USD",
 dueDate: data.dueDate,
 notes: "Thank you for your business!",
 projectId: data.projectId,
 clientId: data.clientId,
 userId: data.userId,
 lineItems: {
 create: [
 {
 description: "Design Phase",
 quantity: 1,
 unitPrice: data.subtotal * 0.4,
 },
 {
 description: "Development Phase",
 quantity: 1,
 unitPrice: data.subtotal * 0.6,
 },
 ],
 },
 payments: data.status === InvoiceStatus.PAID
 ? {
 create: {
 amount: data.subtotal + data.tax,
 method: "stripe",
 status: PaymentStatus.COMPLETED,
 paidAt: data.dueDate,
 },
 }
 : undefined,
 },
 });
}

// ---------------------------------------------------------------------------
// Main Seed Logic
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
 console.log("\nSeeding FreelanceFlow database...\n");

 // 1. Create Admin User
 console.log("Creating users...");
 await createUser(prisma, "admin@freelanceflow.app", "Admin User", Role.ADMIN, true);

 // 2. Create Demo Freelancer
 await createUser(prisma, "freelancer@example.com", "Alex Freeman", Role.FREELANCER, true);
 const freelancer = await prisma.user.findUnique({
 where: { email: "freelancer@example.com" },
 });
 if (!freelancer) throw new Error("Freelancer user not created");

 // 3. Create Demo Client User
 await createUser(prisma, "client@example.com", "Jordan Client", Role.CLIENT, true);
 const clientUser = await prisma.user.findUnique({
 where: { email: "client@example.com" },
 });

 // 4. Create Clients
 console.log("Creating clients...");
 await createClient(prisma, "Acme Corporation", "contact@acme.com", freelancer.id);
 await createClient(prisma, "Globex Industries", "hello@globex.io", freelancer.id);
 await createClient(prisma, "Initech Solutions", "info@initech.com", freelancer.id);

 const acme = await prisma.client.findFirst({
 where: { name: "Acme Corporation", userId: freelancer.id },
 });
 const globex = await prisma.client.findFirst({
 where: { name: "Globex Industries", userId: freelancer.id },
 });
 const initech = await prisma.client.findFirst({
 where: { name: "Initech Solutions", userId: freelancer.id },
 });

 if (!acme || !globex || !initech) {
 throw new Error("Clients not created");
 }

 // 5. Create Projects
 console.log("Creating projects...");
 await createProject(prisma, {
 name: "Website Redesign",
 description: "Complete redesign of the company website with modern UI/UX.",
 status: ProjectStatus.IN_PROGRESS,
 budget: 15000,
 hourlyRate: 125,
 clientId: acme.id,
 userId: freelancer.id,
 });

 await createProject(prisma, {
 name: "Mobile App Development",
 description: "iOS and Android app for inventory management.",
 status: ProjectStatus.PLANNING,
 budget: 45000,
 hourlyRate: 150,
 clientId: globex.id,
 userId: freelancer.id,
 });

 await createProject(prisma, {
 name: "Marketing Campaign",
 description: "Q4 digital marketing campaign across all channels.",
 status: ProjectStatus.COMPLETED,
 budget: 8000,
 hourlyRate: 100,
 clientId: initech.id,
 userId: freelancer.id,
 });

 const websiteProject = await prisma.project.findFirst({
 where: { name: "Website Redesign", userId: freelancer.id },
 });
 const mobileProject = await prisma.project.findFirst({
 where: { name: "Mobile App Development", userId: freelancer.id },
 });
 const marketingProject = await prisma.project.findFirst({
 where: { name: "Marketing Campaign", userId: freelancer.id },
 });

 if (!websiteProject || !mobileProject || !marketingProject) {
 throw new Error("Projects not created");
 }

 // 6. Create Invoices
 console.log("Creating invoices...");
 await createInvoice(prisma, {
 projectId: websiteProject.id,
 clientId: acme.id,
 userId: freelancer.id,
 invoiceNumber: "INV-2025-001",
 status: InvoiceStatus.SENT,
 subtotal: 7500,
 tax: 600,
 dueDate: new Date("2025-04-15"),
 });

 await createInvoice(prisma, {
 projectId: websiteProject.id,
 clientId: acme.id,
 userId: freelancer.id,
 invoiceNumber: "INV-2025-002",
 status: InvoiceStatus.PAID,
 subtotal: 7500,
 tax: 600,
 dueDate: new Date("2025-05-15"),
 });

 await createInvoice(prisma, {
 projectId: mobileProject.id,
 clientId: globex.id,
 userId: freelancer.id,
 invoiceNumber: "INV-2025-003",
 status: InvoiceStatus.DRAFT,
 subtotal: 22500,
 tax: 1800,
 dueDate: new Date("2025-07-01"),
 });

 await createInvoice(prisma, {
 projectId: marketingProject.id,
 clientId: initech.id,
 userId: freelancer.id,
 invoiceNumber: "INV-2025-004",
 status: InvoiceStatus.PAID,
 subtotal: 4000,
 tax: 320,
 dueDate: new Date("2025-02-28"),
 });

 // 7. Create Time Entries
 console.log("Creating time entries...");
 const now = new Date();
 await prisma.timeEntry.createMany({
 data: [
 {
 description: "UI Design - Homepage",
 duration: 3.5,
 billable: true,
 date: new Date(now.getTime() - 3 * 86400000),
 projectId: websiteProject.id,
 userId: freelancer.id,
 },
 {
 description: "Frontend Development - Nav",
 duration: 4,
 billable: true,
 date: new Date(now.getTime() - 2 * 86400000),
 projectId: websiteProject.id,
 userId: freelancer.id,
 },
 {
 description: "Client Meeting - Requirements",
 duration: 1,
 billable: true,
 date: new Date(now.getTime() - 5 * 86400000),
 projectId: mobileProject.id,
 userId: freelancer.id,
 },
 {
 description: "API Integration",
 duration: 2.5,
 billable: true,
 date: new Date(now.getTime() - 1 * 86400000),
 projectId: websiteProject.id,
 userId: freelancer.id,
 },
 {
 description: "Research - Competitor Analysis",
 duration: 2,
 billable: false,
 date: new Date(now.getTime() - 4 * 86400000),
 projectId: websiteProject.id,
 userId: freelancer.id,
 },
 ],
 skipDuplicates: true,
 });

 console.log("\nSeed complete!");
 console.log("\nDemo accounts created:");
 console.log(" ┌────────────────────────────────────────────────────────────┐");
 console.log(" │ Email │ Role │ Password │");
 console.log(" ├────────────────────────────────────────────────────────────┤");
 console.log(` │ admin@freelanceflow.app │ ADMIN │ ${DEMO_PASSWORD} │`);
 console.log(` │ freelancer@example.com │ FREELANCER │ ${DEMO_PASSWORD} │`);
 console.log(` │ client@example.com │ CLIENT │ ${DEMO_PASSWORD} │`);
 console.log(" └────────────────────────────────────────────────────────────┘\n");
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

main()
 .catch((err) => {
 console.error("Seed failed:", err);
 process.exit(1);
 })
 .finally(async () => {
 await prisma.$disconnect();
 });
