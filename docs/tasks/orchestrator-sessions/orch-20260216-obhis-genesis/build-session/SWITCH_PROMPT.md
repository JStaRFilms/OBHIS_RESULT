# Stack Switch Prompt: Prisma/SQLite to Convex

## Copy this prompt and paste it into a new task:

---

**PROMPT START**

I need to migrate this OBHIS Result Management System from Prisma/SQLite to Convex BEFORE continuing development.

## Current State
- Next.js 15 + TypeScript + Tailwind v4
- Prisma + SQLite (with migrations)
- JWT authentication (custom)
- 3 completed build phases (scaffold, auth, student management, academic structure)
- Result entry phase pending

## Target State
- Next.js 15 + TypeScript + Tailwind v4 (unchanged)
- Convex (backend/database/auth)
- Convex Auth (password authentication - simplest option)
- All existing functionality preserved

## Migration Task File
See: `docs/tasks/orchestrator-sessions/orch-20260216-obhis-genesis/build-session/pending/00.5_convex-migration.task.md`

## Key Steps
1. Install Convex and create account
2. Convert `prisma/schema.prisma` to `convex/schema.ts`
3. Setup Convex Auth (password-based)
4. Create Convex functions for all existing API routes
5. Update components to use `useQuery`/`useMutation`
6. Remove Prisma files and dependencies
7. Test all existing functionality

## Documentation Updated
- `docs/Coding_Guidelines.md` - Convex patterns
- `docs/Builder_Prompt.md` - Convex instructions
- `docs/Project_Requirements.md` - Tech stack
- `docs/tasks/orchestrator-sessions/orch-20260216-obhis-genesis/master_plan.md` - Stack decision

## Why Convex Auth?
- Simplest option (no external service setup)
- Built-in password authentication
- Seamless integration with Convex database
- Less configuration than Clerk/Auth0

Please start with the migration task file and work through it systematically.

**PROMPT END**

---

## Quick Reference

### Install Commands
```bash
npm install convex
npx convex dev
npm install @convex-dev/auth
```

### Key Files to Create
- `convex/schema.ts` - Database schema
- `convex/auth.config.ts` - Auth configuration
- `convex/users.ts`, `convex/students.ts`, etc. - Functions

### Key Files to Delete
- `prisma/` directory
- `src/lib/db.ts`
- `src/lib/auth.ts`
- `src/app/api/auth/*` routes

### Environment Variables
```
# Remove
DATABASE_URL="file:./dev.db"

# Add
CONVEX_DEPLOYMENT=your-deployment-name
VITE_CONVEX_URL=https://your-deployment.convex.cloud
```

---

*Generated: 2026-02-19*