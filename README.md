# UG Ops — Uganda Airlines Ground Operations Management

A Next.js 16 ground operations platform with flight data entry, station analytics, AI assistant, live FlightRadar24 tracking, and staff notifications.

## Prerequisites

- **Node.js 20.9+**
- **Docker Desktop** (for PostgreSQL)
- npm

## Quick Start

```bash
# 1. Copy environment variables
cp .env.example .env.local
# Edit .env.local — at minimum set AUTH_SECRET (openssl rand -base64 32)

# 2. Start PostgreSQL (port 5433 — avoids conflict with other Postgres on 5432)
docker compose up -d

# Or run the all-in-one setup script (PowerShell):
# .\scripts\setup-db.ps1

# 3. Install dependencies
npm install

# 4. Run database migrations and seed
npx prisma generate
npx prisma db push
npm run db:seed

# 5. Start dev server (Turbopack)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Ground Ops Manager | manager@ugops.local | demo1234 |
| Station Agent | agent@ugops.local | demo1234 |
| Analyst | analyst@ugops.local | demo1234 |

## Features

- **Dashboard** — Today's KPIs, expandable recent flights, live radar quick-link
- **Flight Entry** — Multi-section form with auto delay calculation (STD → ATD)
- **Analytics** — Delay breakdown, passenger distribution, OTP trend, RASK & fuel variance
- **Live Radar** — FlightRadar24 integration with in-app iframe attempt + fallback deep-links
- **AI Assistant** — LangGraph agent with database tools and Tavily web search
- **Profile** — HR info, management notifications (managers can compose broadcasts)

## Auth

- Email/password (credentials) — always available with seed accounts
- Google OAuth — set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`
- Microsoft Entra ID — set `AUTH_AZURE_AD_CLIENT_ID`, `AUTH_AZURE_AD_CLIENT_SECRET`, `AUTH_AZURE_AD_TENANT_ID`

## AI Configuration

Set `OPENAI_API_KEY` for the AI ops assistant. Optionally set `TAVILY_API_KEY` for web search capabilities.

## Scripts

```bash
npm run dev        # Development server (Turbopack)
npm run build      # Production build
npm run lint       # ESLint (not run during build in Next.js 16)
npm run db:seed    # Re-seed demo data
```

## Tech Stack

- Next.js 16, React 19, TypeScript, Tailwind CSS 4
- Auth.js v5 (NextAuth), Prisma, PostgreSQL
- Recharts, LangGraph.js, OpenAI, Tavily

## Brand Colors

Uganda Airlines-inspired: Black `#000000`, Yellow `#FCDC00`, Red `#D2122E`, White `#FFFFFF`
