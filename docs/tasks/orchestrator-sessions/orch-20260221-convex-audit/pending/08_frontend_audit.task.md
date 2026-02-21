## 🔧 Agent Setup (DO THIS FIRST)

### Workflow to Follow
> Load: `cat .agent/workflows/mode-review.md`

### Prime Agent Context
> MANDATORY: Run `/vibe-primeAgent` first

### Required Skills
> | Skill | Path | Why |
> |-------|------|-----|
> | component-analysis | `C:\Users\johno\.gemini\antigravity\skills\component-analysis\SKILL.md` | Static component safety check |

---

# Task 08: Frontend React Integrity Audit

## Objective
Have a Review agent sanity check the React ecosystem for silent/runtime bugs related to data destructuring or prop-drilling caused by the flattening of DB responses in the previous tasks.

## Scope
1. The type compiler (`tsc --noEmit`) misses runtime variables when things are coercively typed `as any`, or `any` props are passed unknowingly. Find where the most critical forms reside:
   - Student Creation/Update Form
   - Result/Score Entry Tables
2. Execute a dry run review analyzing those specific form sub-trees.
3. Ensure no `student.parents[0].parent.status` patterns persist invisibly in raw JSX.
4. Report vulnerabilities natively. Make spot edits if trivially solvable.

## Definition of Done
- A mid-point QA report on component refactoring robustness is produced.
- All "dirty" data extractions are normalized into clean Convex interfaces.

## Expected Artifacts
- Output log / summary document of component validations at `docs/tasks/orchestrator-sessions/orch-20260221-convex-audit/completed/08_frontend_audit_report.md`
