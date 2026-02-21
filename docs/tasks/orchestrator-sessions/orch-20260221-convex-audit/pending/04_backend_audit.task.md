## 🔧 Agent Setup (DO THIS FIRST)

### Workflow to Follow
> Load: `cat .agent/workflows/mode-review.md`

### Prime Agent Context
> MANDATORY: Run `/vibe-primeAgent` first

### Required Skills
> | Skill | Path | Why |
> |-------|------|-----|
> | convex-security-audit | `C:\Users\johno\.gemini\antigravity\skills\convex-security-audit\SKILL.md` | Deep Convex security review |
> | security-audit | `C:\Users\johno\.gemini\antigravity\skills\security-audit\SKILL.md` | Base security guardrails |

---

# Task 04: Backend Refactor Audit

## Objective
Act as a QA Review agent to audit the refactoring performed in Tasks 1-3. Ensure all code perfectly complies with the Convex schema, query optimization, and security patterns.

## Scope
1. Review `schema.ts`, `users.ts`, `students.ts`, and `scores.ts`.
2. Ensure there are absolutely no JS methods executed inside `filter(q => ...)` scopes.
3. Ensure RBAC or ownership properties are properly checked in mutations (e.g., only Teachers/Admins modifying scores).
4. Run `npx tsc --noEmit` locally specifically targeting the `convex/` directory, if applicable, to ensure no hidden regressions were introduced.

## Definition of Done
- A brief `audit_report.md` is generated detailing any trailing issues found or a clean bill of health.
- If issues are trivial, fix them immediately. If massive, flag them.

## Expected Artifacts
- Modified backend files (if minor issues fixed).
- `docs/tasks/orchestrator-sessions/orch-20260221-convex-audit/completed/04_audit_report.md`
