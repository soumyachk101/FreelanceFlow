#!/bin/bash
# scripts/init-db.sql
# Initial database setup for FreelanceFlow

-- Create extensions if they don't exist
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create a dedicated schema for app data (Prisma uses 'public' by default,
-- but this makes it explicit and allows future separation)
-- Comment out if your Prisma schema already targets the 'public' schema.

-- Set timezone
SET timezone = 'UTC';
