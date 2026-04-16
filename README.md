# IQR Asset Manager (项目共享平台)

Internal project and asset management platform for robotics/automation engineering teams. Track engineering projects, hardware catalogs, software catalogs, task progress, and weekly reports in one place.

## Features

- **Project Management** — Create, search, and filter projects by year/status. Each project tracks phase documents (Requirement → Execution → Joint Test → Deployment → Summary), linked hardware, and linked software.
- **Hardware Catalog** — Maintain a shared hardware library with brand, model, specifications, datasheets, drivers, and documents. Import from Excel. Category management with filtering.
- **Software Catalog** — Organize software by category (color-coded cards). Track versions, changelogs, GitHub links, and per-project version pinning.
- **Task / Progress Management** — Kanban-style task board with drag-and-drop (dnd-kit). Subtasks, dependencies, attachments, priority levels, assignees, and progress tracking. Configurable stages.
- **Weekly Reports** — Auto-generated project-level weekly reports with risk indicators. Personal weekly reports per engineer (last week review + this week plan).
- **Global Search** — Real-time search across projects, hardware, and software from the header.
- **Auth & Roles** — JWT-based authentication (ADMIN / EDITOR / VIEWER). Login rate limiting.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) + React 19 |
| Language | TypeScript 5 |
| UI | Ant Design 6 + Tailwind CSS 4 |
| ORM | Prisma 7 (driver adapter: `@prisma/adapter-pg`) |
| Database | PostgreSQL 16 |
| Validation | Zod 4 |
| Auth | bcryptjs + jose (JWT) |
| Drag & Drop | dnd-kit |
| Containerization | Docker + Docker Compose |

## Quick Start

### Docker (recommended)

```bash
docker compose up
```

This starts PostgreSQL and the app. Visit http://localhost:3000.

### Local Development

**Prerequisites:** Node.js 20+, PostgreSQL 16+

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET

# 3. Set up database
npm run db:push      # Push schema to database
npm run db:seed      # Seed sample data (optional)

# 4. Start dev server
npm run dev          # http://localhost:3000
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (0.0.0.0:3000) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run db:migrate` | Create and apply migrations |
| `npm run db:push` | Push schema to DB (no migration) |
| `npm run db:seed` | Seed database with sample data |

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/iqr_asset_manager` |
| `JWT_SECRET` | Secret for signing JWT tokens | (generate a random 32-byte base64 string) |

## Project Structure

```
src/
├── app/
│   ├── api/              # REST API routes (Next.js route handlers)
│   │   ├── auth/         # Login, logout, current user
│   │   ├── projects/     # CRUD + nested hardware/software/documents
│   │   ├── hardware/     # CRUD + import + nested documents/drivers
│   │   ├── software/     # CRUD + nested versions/documents
│   │   ├── tasks/        # CRUD + batch + reorder + attachments
│   │   ├── reports/      # Weekly + personal reports
│   │   ├── search/       # Global search
│   │   └── upload/       # File upload
│   ├── projects/         # Project list + detail pages
│   ├── hardware/         # Hardware list + detail pages
│   ├── software/         # Software category cards + list + detail
│   ├── progress/         # Kanban task board
│   ├── reports/          # Weekly report + personal report pages
│   ├── phases/           # Phase-based document view
│   ├── admin/            # User management (admin only)
│   └── login/            # Login page
├── components/
│   ├── layout/           # AppLayout (sidebar + header + search)
│   └── projects/         # Project detail sub-components
├── lib/
│   ├── prisma.ts         # Prisma client singleton
│   ├── auth.ts           # JWT auth utilities
│   ├── auth-context.tsx  # React auth context
│   ├── validators.ts     # Zod validation schemas
│   ├── constants.ts      # Enum labels (Chinese) + colors
│   └── hooks/            # Shared React hooks
└── generated/prisma/     # Auto-generated Prisma client (git-ignored)

prisma/
├── schema.prisma         # Database schema (21 models)
└── seed.ts               # Sample data seeder
```

## Data Model

```
Project ──< ProjectHardware >── Hardware
   │                              │
   ├──< ProjectSoftware >─── Software ──< SoftwareVersion
   │                              │              │
   ├──< ProjectPhaseDocument      ├──< SoftwareDocument
   │                              ├──< HardwareDocument
   ├──< Task (self-referential)   ├──< HardwareDriver
   │     ├──< TaskAttachment      └──< HardwareSoftware >── SoftwareVersion
   │     └──< TaskDependency
   │
   └──< WeeklyReportItem >── WeeklyReport

PersonalWeeklyReport (standalone, per engineer per week)
User (ADMIN / EDITOR / VIEWER)
TaskStage (configurable Kanban columns)
HardwareCategory / SoftwareCategory
```

## License

Proprietary. Internal use only.
