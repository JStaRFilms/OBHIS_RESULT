## 🔧 Agent Setup (DO THIS FIRST)

### Workflow to Follow
> Load: `cat .agent/workflows/vibe-build.md`

### Prime Agent Context
> MANDATORY: Run `/vibe-primeAgent` first

### Required Skills
> | Skill | Path | Why |
> |-------|------|-----|
> | nextjs-standards | `C:\Users\johno\.gemini\antigravity\skills\nextjs-standards\SKILL.md` | TS/Next.js integration |

---

# Task 05: Frontend Types - Academic & Results Refactor

## Objective
Strip out lingering "Prisma-isms" from the frontend Zod schemas related to academics and scores, replacing them with schemas native to the flattened responses of Convex.

## Scope
1. Open `src/features/results/types.ts` and `src/features/academic/types.ts`.
2. Find every instance of `.uuid()` (e.g., `z.string().uuid()`) inside schema definitions, and simply convert them to `z.string()`. Convex uses non-UUID base62 IDs (e.g., `jh7...` format), and enforcing `.uuid()` will break all forms and generic endpoints.
3. Fix nested JSON response expectations: `StudentScoreRowSchema`, `TermResultSchema`, etc., must be reviewed to ensure they perfectly shape the returning objects from the backend queries evaluated in Task 3.
4. Replace timestamp expectation mismatches (Convex stores dates natively as `.number()` Unix timestamps, frontend Zod schemas assume strings parsed into `Date` objects). Use Zod transformers natively capable of doing `timestamp -> Date()`.

## Definition of Done
- No `.uuid()` modifiers left in these files.
- Types accurately reflect the refactored Convex querying system returns.
- Type checks verify cleanly against their individual definition files.

## Expected Artifacts
- Modified `src/features/results/types.ts`
- Modified `src/features/academic/types.ts`
