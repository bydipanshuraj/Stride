# AGENTS.md

## Architecture and packages

Stride is a project and issue tracker in a private TypeScript monorepo. Bun 1.3.14 manages dependencies and the `apps/*` and `packages/*` workspaces. Turborepo orchestrates package scripts from the root. The browser talks to the Express API, which accesses PostgreSQL through the shared Prisma package.

| Workspace                                | Responsibilities                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web` (`web`)                       | Next.js 16 App Router and React 19 frontend. Routes live in `src/app`, with workspace pages under `(workspace)/[workspaceSlug]`. TanStack Query manages API data. Tailwind CSS 4, shadcn/Radix primitives, and shared layout components provide the UI.                                                                                        |
| `apps/server` (`@stride/server`)         | Express 5 API. `src/index.ts` starts the server, and `src/app.ts` configures middleware and mounts routes. Domain routers and services cover authentication, workspaces, projects, issues, and teams. Passport handles Google and GitHub OAuth with an Express session. Multer and the AWS SDK handle workspace logo uploads to Cloudflare R2. |
| `packages/database` (`@stride/database`) | Prisma 7 schema, SQL migration history, and shared PostgreSQL client. The package exports `prisma` and selected issue enums from `src/client.ts`. The client uses `@prisma/adapter-pg`.                                                                                                                                                        |

## Development and verification

Run these commands from the repository root with the Bun version declared in `package.json`.

| Command                      | What it runs                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `bun install`                | Installs workspace dependencies using `bun.lock`.                                                                                    |
| `bun run dev`                | Runs Next.js and the API through Turbo. The API uses `tsx watch src/index.ts`. Local defaults are web port 3000 and API port 5000.   |
| `bun run build`              | Runs `next build` for web and `tsc` for the API.                                                                                     |
| `bun run lint`               | Runs the web workspace's ESLint script with Next.js Core Web Vitals and TypeScript rules.                                            |
| `bun run typecheck`          | Runs `tsc --noEmit` in the server and database workspaces. For a standalone web type check, run `bunx tsc --noEmit` from `apps/web`. |
| `bun run --filter web start` | Starts the built Next.js app.                                                                                                        |

The workspace manifests have no test script, and the repository has no app test suite checked in. For manual checks, start both apps and exercise the affected browser flow. The API exposes `GET /health` for process health and `GET /health/db` for a database connectivity check.

- Put `DATABASE_URL` in `packages/database/.env` or supply it in the process environment. Generate the Prisma client before starting or type-checking packages that import it.
- Set `NEXT_PUBLIC_API_URL` for the web app to the API origin. The API uses `FRONTEND_URL` for credentialed CORS and OAuth redirects. The defaults are `http://localhost:5000` for the API listener and `http://localhost:3000` for the allowed frontend origin.
- Server configuration reads `PORT`, `SESSION_SECRET`, and the `GOOGLE_*` and `GITHUB_*` variables `CLIENT_ID`, `CLIENT_SECRET`, and `CALLBACK_URL` for each provider. R2 configuration reads `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, and `R2_SECRET_ACCESS_KEY` at startup, and storage operations use `R2_BUCKET_NAME`. Keep actual credentials in the environment or ignored env files.

## Coding patterns

- Follow `apps/web/AGENTS.md` when working in the web app. It points to the docs bundled with the installed Next.js version.
- In web code, use the existing `@/` alias for `src` imports. Look for reusable primitives under `components/ui`, shared layout under `components/layout`, and domain types under `types`. Client components use `"use client"` where they need hooks or browser interactions.
- Keep web request code in `src/services` and TanStack Query hooks in `src/hooks`. Authenticated requests send `credentials: "include"`. Preserve query keys and invalidate the affected keys after mutations. Check server route paths and JSON response fields when changing a web service.
- In the API, follow the existing router, middleware, and service split. Routers handle HTTP input and responses, and services hold domain operations and Prisma queries. Keep authentication and the relevant workspace, project, or team membership checks in place. Routes under `/workspaces` include the team endpoints, and routes under `/projects` include issue endpoints.
- Reuse the shared Prisma client for API database access. Preserve transactions around related writes, such as workspace creation and allocating an issue number by incrementing the project counter and inserting the issue together.
- Workspace logo uploads use the `logo` multipart field and a 2 MiB in-memory Multer limit. Follow the existing image validation and R2 service flow when changing uploads.

## Database schema and migrations

The schema is `packages/database/prisma/schema.prisma`. The checked-in migrations are under `packages/database/prisma/migrations`.

- `User` has an optional unique email. `OAuthAccount` links users to provider identities and is unique on provider and provider account ID.
- `Workspace` has a globally unique slug. `WorkspaceMember` links a user to a workspace once and records the `OWNER`, `ADMIN`, or `MEMBER` role. `WorkspaceInvitation` tracks email, sender, and invitation status.
- `Project` belongs to a workspace and has a required key unique within that workspace. It tracks status, priority, dates, optional lead, optional archive timestamp, and an issue counter. `ProjectMember` stores the project role with a composite primary key. `ProjectUpdate` records authored updates and project health.
- `Team` belongs to a project and has an identifier unique within that project. `TeamMember` records a unique user/team membership and an `ADMIN` or `MEMBER` role. Some team routes and queries still use the earlier workspace-scoped model. Check those callers against the current schema when working on team features.
- `Issue` belongs to a project and can optionally link to a team, assignee, and creator. Issue numbers are nullable and unique per project when present. Preserve the per-project numbering and optional relations when changing issue flows.

Run Prisma from `packages/database` with the explicit config filename. `prisma7.config.ts` points to the schema and migrations and loads the database package's env file.

```bash
cd packages/database
bunx prisma generate --config prisma7.config.ts
bunx prisma migrate dev --config prisma7.config.ts --name descriptive_change
```

Use `migrate dev` against a development database after editing the schema. Review and commit the resulting SQL migration with the schema change, and rerun `generate` to refresh the ignored client under `packages/database/generated/prisma`. To apply checked-in migrations in a deployment environment, run `bunx prisma migrate deploy --config prisma7.config.ts` from the same package, using that environment's database URL.

Review migration assumptions before applying them to existing data. The project-centric migration drops `Team.workspaceId`, adds a required `Team.projectId` without a backfill, and requires non-null project keys unique within each workspace. Existing databases with teams or incompatible project keys need those data conditions addressed before that migration can apply.
