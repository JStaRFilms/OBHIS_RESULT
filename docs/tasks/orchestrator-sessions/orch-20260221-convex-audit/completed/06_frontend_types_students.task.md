## 🔧 Agent Setup (DO THIS FIRST)

### Workflow to Follow
> Load: `cat .agent/workflows/vibe-build.md`

### Prime Agent Context
> MANDATORY: Run `/vibe-primeAgent` first

### Required Skills
> | Skill | Path | Why |
> |-------|------|-----|
> | nextjs-standards | `C:\Users\johno\.gemini\antigravity\skills\nextjs-standards\SKILL.md` | Typescript modeling |

---

# Task 06: Frontend Types - Students Overhaul

## Objective
Refactor the primary student management Zod schemas to align with Convex definitions over Prisma ORM assumptions.

## Scope
1. Open `src/features/students/types.ts`.
2. Remove `.uuid()` from all underlying definitions.
3. Rework the relational `parents` structure entirely. The frontend currently expects:
   ```typescript
   parents: Array<{
       parent: {
           user: { name: string }
       }
   }>
   ```
   Modify `StudentDetail.parents` array to correctly mimic the `getWithParents` return shape found inside `convex/students.ts`. (i.e. `{ id: Id, relationship: string, name?: string, phone?: string }`).

## Definition of Done
- The `students.ts/types.ts` successfully compiles.
- Types precisely match the shape defined in the `getWithParents` query returned from the Convex database.

## Expected Artifacts
- Modified `src/features/students/types.ts`
