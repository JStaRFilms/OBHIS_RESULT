## 🔧 Agent Setup (DO THIS FIRST)

### Workflow to Follow
> Load: `cat .agent/workflows/vibe-finalize.md`

### Prime Agent Context
> MANDATORY: Run `/vibe-primeAgent` first

### Required Skills
> | Skill | Path | Why |
> |-------|------|-----|
> | nextjs-standards | `C:\Users\johno\.gemini\antigravity\skills\nextjs-standards\SKILL.md` | App architectural finality |

---

# Task 09: Final Build Verification & Orchestrator Report

## Objective
Act as the concluding stage of the Orchestrator pipeline. Ensure all artifacts build for production locally and synthesize a clear completion report for the Visionary/USER.

## Scope
1. Verify `pnpm run build` succeeds over the Next.js project.
2. Verify `pnpm convex typecheck` passes cleanly.
3. Assure there are absolutely zero terminal warnings complaining about unmatched models or undefined Prisma clients in `convex/`.
4. Create the final execution overview documenting exactly what this overarching session accomplished towards removing legacy Prisma references, and confirming that Convex is now the 100% strict source of truth for the project.

## Definition of Done
- The project builds cleanly with zero errors.
- Both backend QA and frontend QA phases yielded passing metrics.
- The `Orchestrator_Summary.md` is accurately populated and placed.

## Expected Artifacts
- `docs/tasks/orchestrator-sessions/orch-20260221-convex-audit/Orchestrator_Summary.md`
