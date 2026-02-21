## 🔧 Agent Setup (DO THIS FIRST)

### Workflow to Follow
> Load: `cat .agent/workflows/vibe-build.md`

### Prime Agent Context
> MANDATORY: Run `/vibe-primeAgent` first

### Required Skills
> | Skill | Path | Why |
> |-------|------|-----|
> | convex-best-practices | `C:\Users\johno\.gemini\antigravity\skills\convex-best-practices\SKILL.md` | Ensure code meets Convex standards |
> | nextjs-standards | `C:\Users\johno\.gemini\antigravity\skills\nextjs-standards\SKILL.md` | Standard vibe-coding rules |

### Check Additional Skills
> Scan all known skills directories for more relevant skills if needed.

---

# Task 01: Backend Schema & Auth Refactor

## Objective
Refactor the `convex/schema.ts` and `convex/auth.config.ts` files to aggressively enforce Convex design principles over leftover Prisma patterns.

## Scope
1. In `convex/schema.ts`, locate all generic `v.string()` types representing enums (e.g., `role`, `gender`, `house`, `status`, `category`) and convert them to explicit literal unions using `v.union(v.literal("A"), v.literal("B"))`.
2. In `convex/schema.ts`, add a `searchIndex` to the `students` table to allow fast searching by `firstName`, `lastName`, or `regNo`.
3. In `convex/auth.config.ts`, remove the `@ts-ignore` above the `Password` provider and correctly type the profile params according to the latest `@convex-dev/auth` specification.

## Definition of Done
- `npx tsc --noEmit` passes for the Convex backend code.
- Schema validators successfully enforce enum constraints.
- `auth.config.ts` has strong types and zero ignore comments.

## Expected Artifacts
- Modified `convex/schema.ts`
- Modified `convex/auth.config.ts`
