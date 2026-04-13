# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

IQR Asset Manager (IQR 项目共享平台) — a Chinese-language internal project/asset management platform for tracking engineering projects, hardware catalogs, software catalogs, task progress, and weekly reports. Built for a robotics/automation engineering team (IQR/Quanser).

## Commands

```bash
npm run dev          # Start dev server (localhost:3000)
npm run build        # Production build
npm run lint         # ESLint
npm run db:generate  # Regenerate Prisma client (after schema changes)
npm run db:migrate   # Create and apply migrations
npm run db:push      # Push schema to DB without migrations
npm run db:seed      # Seed database (npx tsx prisma/seed.ts)
```

Docker: `docker compose up` starts both PostgreSQL and the app.

## Architecture

- **Next.js 16** (App Router) with React 19, TypeScript
- **Ant Design 6** for UI components (wrapped in `AntdRegistry` for SSR)
- **Prisma 7** with PostgreSQL via `@prisma/adapter-pg` (driver adapter, not default engine)
- **Zod 4** for API request validation (`src/lib/validators.ts`)
- **Tailwind CSS 4** for utility styles

### Key directories

- `src/app/` — Next.js App Router pages and API routes
- `src/components/` — React components organized by domain (hardware, software, projects, layout)
- `src/lib/` — Shared utilities: `prisma.ts` (DB client singleton), `validators.ts` (Zod schemas), `constants.ts` (Chinese label maps for enums)
- `src/generated/prisma/` — Auto-generated Prisma client (output configured in schema); do not edit manually
- `prisma/schema.prisma` — Single schema file defining all models
- `public/uploads/` — File upload destination

### Data model

Core entities: **Project**, **Hardware**, **Software** (with **SoftwareVersion**). These are linked via junction tables: `ProjectHardware`, `ProjectSoftware`, `HardwareSoftware`.

Projects have **ProjectPhaseDocument** entries organized by phase (PROPOSAL → HARDWARE_SELECT → DEVELOPMENT → INTEGRATION → TESTING → DEPLOYMENT).

Task management: **Task** (with subtasks via self-referential `parentId`), **TaskStage** (configurable Kanban columns), **TaskDependency**, **TaskAttachment**.

Reporting: **WeeklyReport** / **WeeklyReportItem** (project-level) and **PersonalWeeklyReport** (per-engineer).

### API pattern

All API routes are in `src/app/api/` using Next.js route handlers. RESTful structure with nested resources (e.g., `/api/projects/[id]/hardware/`). Validation uses Zod schemas from `src/lib/validators.ts`, and DB access uses the singleton Prisma client from `src/lib/prisma.ts`.

### Important conventions

- The Prisma client is generated to `src/generated/prisma/` (not the default location). Run `npm run db:generate` after any schema change.
- Prisma uses the `pg` driver adapter (`PrismaPg`), not the default query engine.
- All UI labels and error messages are in Chinese. Enum display labels are defined in `src/lib/constants.ts`.
- The `@/*` path alias maps to `./src/*`.
- AGENTS.md warns that this Next.js version has breaking changes — check `node_modules/next/dist/docs/` before using unfamiliar APIs.
