# FreelanceFlow

**FreelanceFlow** is a full-stack freelance management platform built with Next.js, Prisma, PostgreSQL, and Redis. Track projects, generate invoices, log billable hours, and manage clients — all from one dashboard.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791)
![Redis](https://img.shields.io/badge/Redis-7-DC382D)

---

## Features

- **Project Management** — Create and track projects with budgets, timelines, and status
- **Time Tracking** — Log billable hours against projects with one click
- **Invoice Generation** — Auto-generate invoices from time entries and expenses
- **Client Portal** — Clients can view invoices, submit payments, and approve timesheets
- **Expense Tracking** — Record and categorize project expenses
- **Reports & Analytics** — Revenue, utilization, and project profitability dashboards
- **Recurring Invoices** — Set up automated monthly/quarterly billing
- **Multi-currency** — Support for USD, EUR, GBP, and more
- **Team Collaboration** — Invite team members with role-based access

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), React, Tailwind CSS, shadcn/ui |
| Backend | Next.js API Routes, tRPC |
| Database | PostgreSQL 15 via Prisma ORM |
| Cache / Queue | Redis 7 (BullMQ / Upstash) |
| Auth | NextAuth.js v5 (Auth.js) |
| Payments | Stripe |
| Email | Resend / SendGrid |
| File Storage | S3-compatible (MinIO, Cloudflare R2, AWS S3) |
| PDF | Puppeteer / React-PDF |
| Container | Docker, Docker Compose |
| Deployment | Vercel, Fly.io, or self-hosted (Nginx) |
| CI/CD | GitHub Actions |

---

## Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x
- **PostgreSQL** >= 15.x
- **Redis** >= 7.x (optional for local dev — falls back to in-memory)

---

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/your-org/freelanceflow.git
cd freelanceflow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` with your values. At minimum, set:

```env
DATABASE_URL="postgresql://freelanceflow:password@localhost:5432/freelanceflow"
NEXTAUTH_SECRET="your-32-byte-secret-here"
NEXTAUTH_URL="http://localhost:3002"
```

### 4. Set up the database

```bash
# Run migrations
npm run migrate:up

# Seed demo data
npm run seed
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3002](http://localhost:3002) in your browser.

### Demo accounts

| Email | Password | Role |
|-------|----------|------|
| `admin@freelanceflow.app` | `DemoPass123!` | Admin |
| `freelancer@example.com` | `DemoPass123!` | Freelancer |
| `client@example.com` | `DemoPass123!` | Client |

---

## Available Scripts

```bash
# Development
npm run dev # Start dev server (Next.js)
npm run dev:worker # Start background worker

# Build & Lint
npm run build # Build for production
npm run lint # Run ESLint
npm run typecheck # Run TypeScript compiler

# Database
npm run migrate:up # Run pending migrations
npm run migrate:down # Roll back last migration
npm run migrate:reset # Reset database (drops all data)
npm run migrate:deploy # Deploy migrations (CI/CD safe)
npm run migrate:status # Show migration status
npm run seed # Seed demo data
npm run db:studio # Open Prisma Studio

# Testing
npm run test # Run all tests
npm run test:unit # Unit tests
npm run test:integration # Integration tests
npm run test:e2e # End-to-end tests (Playwright)
npm run test:coverage # Tests with coverage report

# Docker
npm run docker:up # Start all services (docker-compose up)
npm run docker:down # Stop all services
npm run docker:logs # Tail app logs

# Other
npm run clean # Remove .next, node_modules, .cache
```

---

## Deployment

### Option A: Vercel (Recommended for Small Teams)

1. Push your code to GitHub.
2. Import the repo in [Vercel](https://vercel.com/new).
3. Add environment variables from `.env.example` in the Vercel dashboard.
4. Deploy — Vercel auto-detects Next.js.

**Required Vercel env vars:**
- `DATABASE_URL` — your PostgreSQL connection string
- `NEXTAUTH_SECRET` — random 32-byte string
- `REDIS_URL` — Upstash or any Redis URL
- `NEXTAUTH_URL` — your production URL
- `RESEND_API_KEY` — for transactional emails

See `vercel.json` for build settings, cron jobs, and security headers.

---

### Option B: Fly.io (Full-Stack Containers)

```bash
# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Create a PostgreSQL database on Fly
fly postgres create --name freelanceflow-db --region iad

# Create the app
fly launch --copy-config --no-deploy

# Set secrets
fly secrets set DATABASE_URL="postgres://..." NEXTAUTH_SECRET="..." REDIS_URL="..."

# Deploy
fly deploy
```

See `fly.toml` for the full configuration. The Dockerfile handles multi-stage builds automatically.

---

### Option C: Docker Compose (Self-Hosted)

```bash
# Start all services
docker compose up -d

# Run migrations
docker compose exec app npm run migrate:deploy

# Seed data (development only)
docker compose exec app npm run seed

# View logs
docker compose logs -f app
docker compose logs -f worker
```

Services:
- **App** → [http://localhost:3002](http://localhost:3002)
- **PostgreSQL** → `localhost:5432`
- **Redis** → `localhost:6379`

---

### Option D: Nginx Reverse Proxy (Behind a Load Balancer)

Place `nginx.conf` in `/etc/nginx/sites-available/freelanceflow` and symlink it:

```bash
sudo ln -s /etc/nginx/sites-available/freelanceflow /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

---

## Project Structure

```
freelanceflow/
├── src/
│ ├── app/ # Next.js App Router
│ │ ├── (auth)/ # Auth pages (login, signup)
│ │ ├── (dashboard)/ # Protected dashboard routes
│ │ └── api/ # API route handlers
│ ├── components/ # Shared React components
│ │ └── ui/ # shadcn/ui components
│ ├── lib/ # Utilities, helpers, database client
│ ├── workers/ # Background job processors
│ └── middleware.ts # Next.js middleware
├── prisma/
│ └── schema.prisma # Database schema
├── scripts/
│ ├── migrate.ts # Migration runner
│ └── seed.ts # Database seeder
├── Dockerfile # Multi-stage production build
├── docker-compose.yml # Full-stack dev environment
├── fly.toml # Fly.io config
├── vercel.json # Vercel config
├── nginx.conf # Nginx reverse proxy
├── .env.example # Environment template
└── .github/workflows/ci.yml # CI/CD pipeline
```

---

## Database Schema

The Prisma schema defines these core models:

- **User** — Freelancers, clients, and admins
- **Client** — Contact info for clients
- **Project** — Work projects with budget, timeline, status
- **TimeEntry** — Billable/non-billable time logs
- **Invoice** — Line-item invoices with tax and discounts
- **Payment** — Payment records linked to invoices
- **Expense** — Project-related expenses
- **Contract** — Generated contract documents

See `prisma/schema.prisma` for the full schema.

---

## CI/CD Pipeline

GitHub Actions runs on every push and PR:

1. **Lint & Type Check** — ESLint + TypeScript
2. **Unit & Integration Tests** — With PostgreSQL + Redis services
3. **Docker Build** — Multi-arch (amd64 + arm64), cached layers
4. **Dependency Review** — Blocks high-severity vulnerabilities on PRs
5. **Security Audit** — Trivy vulnerability scan
6. **Vercel Deploy** — Preview on PR, production on main
7. **Fly.io Deploy** — Production deployment on main branch
8. **Database Migrations** — Auto-run after each production deploy

---

## Environment Variables

See `.env.example` for the complete list. Key variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `NEXTAUTH_SECRET` | JWT signing secret (32+ chars) | Yes |
| `NEXTAUTH_URL` | Public application URL | Yes |
| `REDIS_URL` | Redis connection string | Yes (production) |
| `RESEND_API_KEY` | Email delivery API key | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes (payments) |
| `S3_*` | S3 file storage credentials | No (optional) |

---

## Troubleshooting

### Port 3002 already in use

```bash
# Find the process
lsof -i :3002

# Kill it
kill -9 <PID>
```

### Prisma migration conflicts

```bash
# Reset local database
npm run migrate:reset

# Re-seed
npm run seed
```

### Docker containers won't start

```bash
# Check logs
docker compose logs app
docker compose logs postgres

# Rebuild from scratch
docker compose down -v
docker compose build --no-cache
docker compose up -d
```

---

## Contributing

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/my-feature`).
3. Commit your changes (`git commit -m 'Add my feature'`).
4. Push to the branch (`git push origin feature/my-feature`).
5. Open a Pull Request.

Please ensure:
- All tests pass (`npm run test`)
- Lint passes (`npm run lint`)
- TypeScript compiles without errors (`npm run typecheck`)
- New features include tests and documentation

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

## Support

- **Documentation**: [docs.freelanceflow.app](https://docs.freelanceflow.app)
- **Issues**: [GitHub Issues](https://github.com/your-org/freelanceflow/issues)
- **Email**: [support@freelanceflow.app](mailto:support@freelanceflow.app)
