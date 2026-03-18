# Workspace

## Overview

Tunisian Student E-Learning Platform ("Mazad") - a comprehensive bilingual (Arabic/French) platform for Tunisian students from primary school to university.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2)
- **Charts**: Recharts

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── tunisian-learn/     # React + Vite frontend (main app)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   ├── integrations-openai-ai-server/  # OpenAI server integration
│   └── integrations-openai-ai-react/   # OpenAI React integration
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## App Features

1. **Landing Page** - Bilingual welcome page with username sign-in
2. **Onboarding** - Profile setup: school level, grade, school, subjects, language preference
3. **Learning Hub** - Browse/filter/upload study resources (summaries, notes, exams, exercises)
4. **Study Rooms** - Collaborative chat rooms organized by subject and level
5. **Moncef AI** - Empathetic AI mentor chatbot for emotional support and motivation
6. **Analytics Dashboard** - Power BI-style stats: KPI cards, charts by level/type/subject, activity trends

## Database Tables

- `users` - User profiles with school level, grade, subjects
- `resources` - Learning materials (summaries, notes, exams, exercises)
- `rooms` - Study rooms by subject/level
- `room_messages` - Chat messages within rooms

## API Routes

- `GET/POST /api/auth/me` - User profile
- `POST /api/auth/profile` - Create/update profile
- `GET/POST /api/resources` - List/create resources
- `POST /api/resources/:id/like` - Like/unlike resource
- `GET/POST /api/rooms` - List/create study rooms
- `GET/POST /api/rooms/:id/messages` - Room chat messages
- `POST /api/openai/support/chat` - AI emotional support (SSE streaming)
- `GET /api/analytics/dashboard` - Dashboard statistics

## Authentication

Username-based auth stored in localStorage. Username sent via `x-username` header with each API request.

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all lib packages as project references.
