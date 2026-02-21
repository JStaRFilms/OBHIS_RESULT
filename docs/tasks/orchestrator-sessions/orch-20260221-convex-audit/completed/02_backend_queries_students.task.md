## 🔧 Agent Setup (DO THIS FIRST)

### Workflow to Follow
> Load: `cat .agent/workflows/vibe-build.md`

### Prime Agent Context
> MANDATORY: Run `/vibe-primeAgent` first

### Required Skills
> | Skill | Path | Why |
> |-------|------|-----|
> | convex-best-practices | `C:\Users\johno\.gemini\antigravity\skills\convex-best-practices\SKILL.md` | Core patterns for DB filters |
> | nextjs-standards | `C:\Users\johno\.gemini\antigravity\skills\nextjs-standards\SKILL.md` | - |

---

# Task 02: Backend Queries - Students & Users Optimization

## Objective
Fix full-table scan anti-patterns in the `students.ts` and `users.ts` Convex queries by migrating filtering logic from JavaScript memory to Convex database filters.

## Scope
1. In `convex/users.ts` `getAll`, the query uses `.collect()` then `.filter(u => ...)` in JS. Rewrite this to use `q.eq(q.field("isActive"), args.isActive)` inside standard Convex filters.
2. In `convex/students.ts` `getAll`, apply the same optimization to push `isActive` filtering into the database engine.
3. In `convex/students.ts` `search`, replace the `.collect()` and JS string `.includes()` with Convex's `ctx.db.query("students").withSearchIndex(...)`, utilizing the newly added search index from Task 01.

## Definition of Done
- No `.collect()` calls occur before necessary filtering.
- Full-text search correctly uses `withSearchIndex`.
- Type checks pass.

## Expected Artifacts
- Modified `convex/users.ts`
- Modified `convex/students.ts`
