<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AmerBazar Development Rules

## Project Identity

Name: AmerBazar
Bangla: আমার বাজার
Purpose: Community marketplace for pre-owned goods.

## Architecture

AmerBazar consists of TWO independent projects:

1. AmerBazar: Next.js frontend.
2. AmerBazar-Server: Express.js backend.

IMPORTANT:

- This is NOT a monorepo.
- Each project has its own Git repository.
- Each project has its own package.json and dependencies.
- Each project has its own README.md and environment configuration.
- Never create a shared root package.json.
- Never initialize Git at the common parent workspace.
- Never combine frontend and backend source code.

## Frontend Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Motion

## Backend Stack

- Express.js
- TypeScript
- MongoDB
- BetterAuth
- JWT-based RBAC

## Brand Colors

Primary: #065F46
Secondary: #D1FAE5
Accent: #D97706
Background: #F9FAFB
Surface: #FFFFFF
Heading: #111827
Body: #4B5563

## Development Rules

1. Follow the supplied project requirements.
2. Use modular, maintainable architecture.
3. Inspect existing files before modifying them.
4. Do not rewrite unrelated working code.
5. Never install unnecessary packages.
6. Secure all environment variables.
7. Validate frontend and backend inputs.
8. Implement proper authentication and authorization.
9. Maintain responsive design.
10. Test every implemented feature.
11. Use meaningful Git commits.
12. Keep documentation updated.

## Repository Rules

- Work only in the repository assigned to the current task.
- Never modify the other repository unless explicitly instructed.
- When integration is required, use documented API contracts.
- Keep frontend and backend Git histories completely independent.

## OpenCode Workflow

1. Inspect existing implementation.
2. Plan the requested task.
3. Implement only the approved task.
4. Run relevant tests and builds.
5. Fix introduced errors.
6. Summarize modified files and results.
7. Do not proceed to unrelated tasks automatically.
