# Task: Phase 6 - Approval Workflow (FR-024 to FR-028)

**Session ID:** orch-20260216-obhis-genesis
**Source:** Orchestrator - Build Session
**Context:** Continuing from Phase 5 (Result Entry) - implementing the approval workflow for submitted scores
**Priority:** P0 (MUS - Minimum Usable State)
**Dependencies:** Phase 5 completed (Score Entry, Draft/Submit workflow)
**Created At:** 2026-02-19

---

## 📋 Objective

Implement the complete approval workflow for result management:
1. Admin Approval Queue showing submitted subjects by class
2. Result Review Interface for detailed score review
3. Approve/Reject functionality with notifications
4. Position Calculation with tie handling
5. Publish Results to make them visible to parents/students

---

## 🎯 Scope

**In Scope:**
- FR-024: Admin Approval Queue (Subject-Based)
- FR-025: Result Review Interface (Subject-Based)
- FR-026: Approve/Reject Results
- FR-027: Position Calculation
- FR-028: Publish Results

**Out of Scope:**
- FR-029: Result Modification Post-Publish (P2 - Future feature)
- Analytics and reporting features
- Parent/Student portals (Phase 8)

---

## 📚 Context

### Previous Phase Results
Phase 5 (Result Entry) is complete with:
- Score entry form at `/teacher/results/entry`
- Score entry grid component (`ScoreEntryGrid.tsx`)
- Bulk score submission API (`/api/scores/bulk`)
- Draft/Submit workflow implemented
- Psychomotor, Affective, and Comments forms

### Key Concepts
1. **Subject-Based Approval**: Teachers submit scores by subject (not by student), so approval happens at the Subject/Class level
2. **Status Flow**: DRAFT → SUBMITTED → APPROVED → PUBLISHED
3. **Position Calculation**: Must handle ties correctly (same position, next skipped)
4. **Visibility**: Only PUBLISHED results are visible to parents/students

### Mockup Reference
- `docs/mockups/result-approval.html` - Approval queue UI

### Database Schema (Already Exists)
```prisma
model SubjectScore {
  status: SubjectScoreStatus @default(DRAFT)
  approvedById: String?
  approvedAt: DateTime?
  rejectedById: String?
  rejectedAt: DateTime?
  rejectionReason: String?
}

model TermResult {
  status: TermResultStatus @default(PENDING)
  position: Int?
  totalStudents: Int?
  totalScore: Float
  averageScore: Float
  publishedAt: DateTime?
}

enum SubjectScoreStatus {
  DRAFT
  SUBMITTED
  APPROVED
  REJECTED
  PUBLISHED
}

enum TermResultStatus {
  PENDING
  COMPLETE
  APPROVED
  PUBLISHED
}
```

---

## ✅ Definition of Done

### FR-024: Admin Approval Queue
- [ ] Approval queue page exists at `/admin/results/review`
- [ ] Shows all classes with submitted subjects
- [ ] Shows completion percentage per class
- [ ] Shows which teacher submitted each subject
- [ ] Shows pending subjects (not yet submitted)
- [ ] "Review" link to view detailed scores
- [ ] "Approve" button for individual subjects
- [ ] "Approve All Submitted" for batch approval

### FR-025: Result Review Interface
- [ ] Review page shows all students for a subject/class
- [ ] Grid format matches teacher entry view
- [ ] Shows teacher who submitted and when
- [ ] Class average and statistics displayed
- [ ] Grade distribution visible
- [ ] Unusual scores highlighted (very low/high)

### FR-026: Approve/Reject Results
- [ ] Approve button updates all scores to APPROVED
- [ ] Reject button requires reason text
- [ ] Rejection sends notification to teacher
- [ ] TermResult auto-updates when all subjects approved
- [ ] Audit log records approvals/rejections

### FR-027: Position Calculation
- [ ] Positions calculated within each class
- [ ] Positions based on average score
- [ ] Ties handled correctly (same position, next skipped)
- [ ] Position and totalStudents stored in database
- [ ] Recalculated when results approved

### FR-028: Publish Results
- [ ] Admin can publish by class or individual
- [ ] Only APPROVED results can be published
- [ ] Status changes to PUBLISHED
- [ ] publishedAt timestamp recorded
- [ ] Parents notified of new results

---

## 📁 Expected Artifacts

| File | Purpose |
|------|---------|
| `src/app/admin/results/review/page.tsx` | Approval queue page |
| `src/app/admin/results/review/[termId]/[className]/[subjectId]/page.tsx` | Subject review page |
| `src/app/api/admin/results/queue/route.ts` | Get approval queue data |
| `src/app/api/admin/results/approve/route.ts` | Approve scores API |
| `src/app/api/admin/results/reject/route.ts` | Reject scores API |
| `src/app/api/admin/results/publish/route.ts` | Publish results API |
| `src/lib/scoring/position.ts` | Position calculation algorithm |
| `src/features/results/components/SubjectReviewGrid.tsx` | Review grid component |
| `src/features/results/approval.service.ts` | Approval business logic |

---

## 🚫 Constraints

- ONLY perform the work outlined above
- Follow the mockup design in `docs/mockups/result-approval.html`
- Run `npx tsc --noEmit` after EVERY TypeScript file edit
- Do NOT deviate from the specified scope
- Signal completion using `attempt_completion` tool
- Create `05_approval-workflow.result.md` file with summary when complete

---

## 📝 Implementation Notes

### Position Calculation Algorithm
```typescript
// Example tie handling:
// Student A: 95% -> Position 1
// Student B: 95% -> Position 1 (tie)
// Student C: 90% -> Position 3 (skipped 2)
// Student D: 85% -> Position 4
```

### Approval Flow
```
Teacher submits → Admin reviews → Admin approves/rejects
                      ↓
              If approved:
              - Update SubjectScore status to APPROVED
              - Check if all subjects for student are approved
              - If yes, update TermResult to COMPLETE
              - Calculate positions when class is complete
                      ↓
              Admin publishes:
              - Update TermResult to PUBLISHED
              - Set publishedAt timestamp
              - Notify parents
```

### Key API Endpoints to Create
1. `GET /api/admin/results/queue` - Get approval queue
2. `POST /api/admin/results/approve` - Approve subject scores
3. `POST /api/admin/results/reject` - Reject subject scores
4. `POST /api/admin/results/publish` - Publish results

---

*Generated by vibe-orchestrator mode*
