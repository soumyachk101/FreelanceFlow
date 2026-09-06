# FreelanceFlow Monorepo

AI-powered finance dashboard for freelancers. Track income, expenses, projects, and taxes with intelligent insights.

## Structure

```
freelanceflow/
├── frontend/ # Next.js frontend app
├── backend/ # Express backend API
├── shared/ # Shared TypeScript types and constants
├── supabase/ # Database migrations
├── docs/ # Project documentation
└── docker-compose.yml # Docker services
```

## Getting Started

```bash
# Install dependencies
npm install

# Run both frontend and backend in development
npm run dev

# Or run individually
npm run dev:frontend # Next.js on port 3001
npm run dev:backend # Express on port 3000
```

## Documentation

See `/docs` for detailed documentation including:
- API Specification
- Database Schema
- Component Structure
- UI/UX Design
- PRD, TRD, and Architecture docs

## Stack

- **Frontend**: Next.js 14, React, Tailwind CSS, Zustand, Radix UI
- **Backend**: Express, TypeScript, BullMQ, OpenAI
- **Database**: Supabase (PostgreSQL)
- **Payments**: Stripe, PayPal
