# Orchestrator Master Plan: Convex Refactoring & Audit

## Session ID: `orch-20260221-convex-audit`

### Overview
This session aims to root out lingering "Prisma-isms" and Convex anti-patterns identified during the initial security schema audit. We will systematically refactor the Convex backend layers, conduct a mid-point backend audit, completely overhaul the frontend Zod schemas to align with Convex documents, run iterative type alignment passes, and conclude with a final architectural sign-off.

### Skills Registry
The following skills from `C:\Users\johno\.gemini\antigravity\skills` will be utilized across these tasks:
- `convex-best-practices`: Used for schema, query optimization, and resolving JS-filter anti-patterns.
- `convex-security-audit`: Used during the mid-point backend audit to verify the newly refactored queries cannot leak data.
- `nextjs-standards`: Utilized to rewrite frontend TS types to conform correctly with Next.js App Router rules.
- `component-analysis`: Used by the frontend audit agent to ensure forms and UI components properly consume flattened Convex shapes.

### Task Pipeline

| # | Task | Mode | Status | Description |
|---|------|------|--------|-------------|
| 01 | `01_backend_schema_auth.task.md` | `vibe-code` | Pending | Enforce Zod-style literal enums in `schema.ts`, fix `@ts-ignore` in `auth.config.ts`. |
| 02 | `02_backend_queries_students.task.md` | `vibe-code` | Pending | Rewrite `getAll` filters, implement `withSearchIndex` for `students`. |
| 03 | `03_backend_queries_scores.task.md` | `vibe-code` | Pending | Fix critical `.includes()` bug in `getByClassTermSubject` using indexed Promises. |
| 04 | `04_backend_audit.task.md` | `vibe-review` | Pending | Deep audit of Convex functions to ensure DB efficiency before modifying frontend. |
| 05 | `05_frontend_types_academic.task.md` | `vibe-code` | Pending | Remove `.uuid()`, fix Dates to timestamps, and flatten relational Prisma types. |
| 06 | `06_frontend_types_students.task.md` | `vibe-code` | Pending | Re-shape Student details and parent relationships away from Prisma nested shapes. |
| 07 | `07_frontend_type_alignment.task.md` | `vibe-code` | Pending | Fix all broken imports and type errors across React components. Run `npx tsc --noEmit`. |
| 08 | `08_frontend_audit.task.md` | `vibe-review` | Pending | Review UI forms/tables for silent failures resulting from type flattening. |
| 09 | `09_final_verification.task.md` | `vibe-architect` | Pending | Final global build checks, test execution, and sign-off report generation. |

## Progress Tracker
- [ ] Phase 1: Backend Overhaul (Tasks 1-3)
- [ ] Phase 2: Backend Audit Validation (Task 4)
- [ ] Phase 3: Frontend Type Overhaul (Tasks 5-6)
- [ ] Phase 4: Application Alignment (Task 7)
- [ ] Phase 5: UI Integrity Validation (Task 8)
- [ ] Phase 6: Sign-off (Task 9)
