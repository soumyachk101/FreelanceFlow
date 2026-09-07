#!/usr/bin/env tsx
/**
 * FreelanceFlow - Database Migration Runner
 *
 * Usage:
 * npm run migrate:up # Run pending migrations (default)
 * npm run migrate:down # Roll back last migration
 * npm run migrate:reset # Reset database (WARNING: drops all data)
 * npm run migrate:deploy # Apply all pending migrations (CI/CD)
 * npm run migrate:status # Show migration status
 */

import { PrismaClient, Prisma } from "@prisma/client";
import { execSync } from "node:child_process";
import * as path from "node:path";
import * as fs from "node:fs";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const SCHEMA_PATH = path.resolve(__dirname, "../../prisma/schema.prisma");
const MIGRATIONS_DIR = path.resolve(__dirname, "../../prisma/migrations");
const LOCK_FILE = path.resolve(__dirname, "../../prisma/migrations/.lock");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function checkEnv(): void {
 if (!process.env.DATABASE_URL) {
 console.error(
 "ERROR: DATABASE_URL environment variable is not set.\n"
 + "Example: DATABASE_URL='postgresql://user:pass@host:5432/dbname' npm run migrate:up"
 );
 process.exit(1);
 }
}

function getAppliedMigrations(prisma: PrismaClient): string[] {
 try {
 return prisma.$queryRaw<
 string[]
 >`SELECT migration_name FROM _prisma_migrations ORDER BY finished_at ASC`;
 } catch {
 // _prisma_migrations table doesn't exist yet
 return [];
 }
}

function listFilesystemMigrations(): string[] {
 if (!fs.existsSync(MIGRATIONS_DIR)) {
 fs.mkdirSync(MIGRATIONS_DIR, { recursive: true });
 return [];
 }
 return fs
 .readdirSync(MIGRATIONS_DIR)
 .filter((f) => fs.statSync(path.join(MIGRATIONS_DIR, f)).isDirectory())
 .filter((f) => !f.startsWith("."))
 .sort();
}

// ---------------------------------------------------------------------------
// Migration Operations
// ---------------------------------------------------------------------------

async function migrateUp(): Promise<void> {
 checkEnv();
 const prisma = new PrismaClient();

 console.log("Running pending migrations...");

 try {
 await prisma.$connect();
 const applied = new Set(getAppliedMigrations(prisma));
 const all = listFilesystemMigrations();
 const pending = all.filter((m) => !applied.has(m));

 if (pending.length === 0) {
 console.log("Database is up to date. No pending migrations.");
 await prisma.$disconnect();
 return;
 }

 console.log(`Found ${pending.length} pending migration(s):\n`);
 pending.forEach((m) => console.log(` - ${m}`));

 for (const migrationName of pending) {
 console.log(`\nApplying: ${migrationName}`);
 try {
 // Use Prisma migrate deploy for production-safe migrations
 execSync(`npx prisma migrate deploy`, {
 stdio: "inherit",
 env: { ...process.env, PRISHA_MIGRATION_NAME: migrationName },
 });
 console.log(`Applied: ${migrationName}`);
 } catch (err) {
 console.error(`FAILED to apply migration: ${migrationName}`);
 process.exit(1);
 }
 }

 console.log(`\nAll ${pending.length} migration(s) applied successfully.`);
 } catch (err) {
 console.error("Migration failed:", err);
 process.exit(1);
 } finally {
 await prisma.$disconnect();
 }
}

async function migrateDown(): Promise<void> {
 checkEnv();

 console.log("WARNING: Rolling back the last migration will DROP data added by it.");
 console.log("This operation is irreversible. Press Ctrl+C to cancel...");
 await new Promise((resolve) => setTimeout(resolve, 5000));

 const prisma = new PrismaClient();

 try {
 await prisma.$connect();
 const applied = getAppliedMigrations(prisma);

 if (applied.length === 0) {
 console.log("No migrations to roll back.");
 await prisma.$disconnect();
 return;
 }

 const lastMigration = applied[applied.length - 1];
 console.log(`Rolling back: ${lastMigration}`);

 execSync(`npx prisma migrate resolve --rolled-back ${lastMigration}`, {
 stdio: "inherit",
 });
 console.log(`Rolled back: ${lastMigration}`);
 } catch (err) {
 console.error("Rollback failed:", err);
 process.exit(1);
 } finally {
 await prisma.$disconnect();
 }
}

async function migrateReset(): Promise<void> {
 console.log("WARNING: This will RESET the entire database, deleting ALL data.");
 console.log("Press Ctrl+C to cancel within 10 seconds...");
 await new Promise((resolve) => setTimeout(resolve, 10000));

 checkEnv();

 console.log("Resetting database...");
 try {
 execSync("npx prisma migrate reset --force", {
 stdio: "inherit",
 });
 console.log("Database reset complete.");
 } catch (err) {
 console.error("Reset failed:", err);
 process.exit(1);
 }
}

async function migrateDeploy(): Promise<void> {
 // CI/CD safe: apply pending without interactive prompts
 checkEnv();

 console.log("Deploying migrations (CI/CD mode)...");
 try {
 execSync("npx prisma migrate deploy", { stdio: "inherit" });
 console.log("Deploy complete.");
 } catch (err) {
 console.error("Deploy failed:", err);
 process.exit(1);
 }
}

async function migrateStatus(): Promise<void> {
 checkEnv();
 const prisma = new PrismaClient();

 try {
 await prisma.$connect();
 const applied = new Set(getAppliedMigrations(prisma));
 const all = listFilesystemMigrations();

 console.log("\nMigration Status:\n");
 console.log("NAME | STATUS");
 console.log("-----|-------");

 for (const name of all) {
 const status = applied.has(name) ? "applied" : "pending";
 console.log(`${name} | ${status}`);
 }

 const pending = all.filter((m) => !applied.has(m));
 console.log(`\nTotal: ${all.length} | Applied: ${applied.size} | Pending: ${pending.length}\n`);
 } catch (err) {
 console.error("Status check failed:", err);
 process.exit(1);
 } finally {
 await prisma.$disconnect();
 }
}

// ---------------------------------------------------------------------------
// CLI Entry Point
// ---------------------------------------------------------------------------

const command = process.argv[2] || "up";

switch (command) {
 case "up":
 await migrateUp();
 break;
 case "down":
 await migrateDown();
 break;
 case "reset":
 await migrateReset();
 break;
 case "deploy":
 await migrateDeploy();
 break;
 case "status":
 await migrateStatus();
 break;
 default:
 console.error(`Unknown command: ${command}`);
 console.error("Usage: migrate.ts [up|down|reset|deploy|status]");
 process.exit(1);
}
