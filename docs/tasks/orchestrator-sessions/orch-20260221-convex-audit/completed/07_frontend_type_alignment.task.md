## 🔧 Agent Setup (DO THIS FIRST)

### Workflow to Follow
> Load: `cat .agent/workflows/mode-code.md`

### Prime Agent Context
> MANDATORY: Run `/vibe-primeAgent` first

### Required Skills
> | Skill | Path | Why |
> |-------|------|-----|
> | nextjs-standards | `C:\Users\johno\.gemini\antigravity\skills\nextjs-standards\SKILL.md` | React/Next compiler fixes |
> | code-review | `C:\Users\johno\.gemini\antigravity\skills\code-review\SKILL.md` | Identifying and rolling back breaking component changes |

---

# Task 07: Frontend Application Alignment

## Objective
Identify any React forms, components, layouts, or hooks currently relying on broken relational structures or string UUID parameters and modify them to satisfy the VibeCode TS compliancy directive.

## Scope
1. Run `npx tsc --noEmit` locally specifically targeting the frontend `src/` directory.
2. Locate all pages, components, and hooks throwing TS mismatches resulting from Tasks 05 and 06.
3. Systematically trace the imports for changed Zod schemas and update component logic:
   - If a form previously pushed up `.uuid()` format validation and was catching string IDs, update the `useEffect` or state hook parsing.
   - If tables rely on deep dot notations like `student.parents[0].parent.user.name`, simplify the accessor down to the shape defined in Task 06.
4. Iterate `tsc --noEmit` and component adjustments until zero TS compilation errors arise.

## Definition of Done
- Strict TS compilation (`npx tsc --noEmit`) passes cleanly globally.
- Form validation schemas map directly over the mutations input schemas.

## Expected Artifacts
- Various modified `.tsx` and `.ts` component files across `src/features/`
