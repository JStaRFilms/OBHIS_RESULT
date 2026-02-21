# Task: Result Entry System (FR-017, FR-018, FR-019, FR-020, FR-021, FR-022)

**Session ID:** orch-20260216-obhis-genesis
**Source:** Orchestrator - Build Phase 5 (CORE MODULE)
**Context:** Implement the core result entry system for OBHIS using Convex
**Priority:** P0 - CRITICAL
**Dependencies:** 00.5_convex-migration.task.md (MUST COMPLETE FIRST), 03_academic-structure.task.md
**Created At:** 2026-02-19

> **IMPORTANT:** This task requires Convex. Complete `00.5_convex-migration.task.md` first!

---

## 📋 Objective

Implement the **CORE** result entry system including:
- FR-017: Score Entry Form (Subject-Centric) - **CRITICAL**
- FR-018: Auto-Calculation of Totals & Grades
- FR-019: Psychomotor Skills Assessment
- FR-020: Affective Domain Assessment
- FR-021: Teacher Comments
- FR-022: Draft/Submit Workflow

---

## 🎯 Scope

**In Scope:**
- Subject-centric score entry (NOT student-centric)
- Spreadsheet-style grid for efficient data entry
- Auto-calculation of totals and grades
- Psychomotor skills rating (A-E scale)
- Affective domain rating (1-5 scale)
- Teacher comments per student
- Draft/Submit workflow with status tracking
- API routes for bulk score operations
- Prisma schema updates for SubjectScore, TermResult

**Out of Scope:**
- FR-023: Mid-Term Report Entry (Future)
- Admin approval workflow (Phase 6)
- PDF generation (Phase 7)

---

## 📚 Context

### CRITICAL: Subject-Centric Entry Model
> **DO NOT** build a student-centric entry where a teacher selects a student and enters all subjects.
> Teachers typically only teach 1-2 subjects and cannot enter scores for subjects they don't teach.

**Correct Flow:**
1. Teacher selects their **assigned subject**
2. Teacher selects **assigned class**
3. System shows **all students** in that class for score entry

### Mockup Reference
The result entry page MUST match [`docs/mockups/result-entry.html`](docs/mockups/result-entry.html):
- Spreadsheet-style grid with sticky columns
- CA1, CA2, CA3 (max 20), Exam (max 40)
- Auto-calculated Total and Grade
- Tab navigation (Academic Scores, Psychomotor, Affective)
- Save Draft and Submit buttons

### Score Validation
| Field | Max | Validation |
|-------|-----|------------|
| CA1 | 20 | 0-20 |
| CA2 | 20 | 0-20 |
| CA3 | 20 | 0-20 |
| Exam | 40 | 0-40 |
| Total | 100 | Auto-calculated |

### Psychomotor Skills (A-E Scale)
- Handwriting
- Creative Activities
- Physical Activity
- Music

### Affective Domain (1-5 Scale)
- Punctuality
- Attentiveness
- Honesty
- Obedience
- Cooperation
- Self-Control
- Neatness
- Leadership
- Responsibility

---

## ✅ Definition of Done

### FR-017: Score Entry Form
- [ ] Teacher can select session, term, subject (from assigned), class (from assigned)
- [ ] Subject dropdown shows only teacher's assigned subjects
- [ ] Class dropdown shows only classes assigned for that subject
- [ ] All students in class displayed in grid rows
- [ ] Input fields for CA1, CA2, CA3, Exam per student
- [ ] Scores validated against max values
- [ ] Total and Grade auto-calculated on input
- [ ] Spreadsheet-style navigation (Tab, Arrow keys)

### FR-018: Auto-Calculation
- [ ] Total calculated as CA1 + CA2 + CA3 + Exam
- [ ] Grade determined from configured grading scale
- [ ] Grade displayed immediately as score entered
- [ ] Calculated values stored in database

### FR-019: Psychomotor Skills
- [ ] Rating scale A-E for each skill
- [ ] Skills: Handwriting, Creative Activities, Physical Activity, Music
- [ ] Saved per student per term

### FR-020: Affective Domain
- [ ] Rating scale 1-5 for each trait
- [ ] Traits: Punctuality, Attentiveness, Honesty, Obedience, Cooperation, Self-Control, Neatness, Leadership, Responsibility
- [ ] Saved per student per term

### FR-021: Teacher Comments
- [ ] Text input for comments per student
- [ ] Max 500 characters
- [ ] Saved per student per term

### FR-022: Draft/Submit Workflow
- [ ] Subject scores can be saved as DRAFT
- [ ] DRAFT scores can be edited unlimited times
- [ ] Submit requires all student scores complete
- [ ] SUBMITTED scores cannot be edited by teacher
- [ ] Status badge visible in UI

---

## 📁 Expected Artifacts

### Pages
| File | Purpose |
|------|---------|
| `src/app/teacher/results/entry/page.tsx` | Main result entry page |
| `src/app/teacher/results/page.tsx` | Teacher results dashboard |

### API Routes
| File | Purpose |
|------|---------|
| `src/app/api/scores/route.ts` | GET scores for subject/class/term |
| `src/app/api/scores/bulk/route.ts` | POST bulk score save/submit |
| `src/app/api/scores/[id]/route.ts` | PATCH single score |
| `src/app/api/teacher/assignments/route.ts` | GET teacher's subject assignments |

### Components
| File | Purpose |
|------|---------|
| `src/features/results/components/ScoreEntryGrid.tsx` | Spreadsheet grid |
| `src/features/results/components/PsychomotorForm.tsx` | Skills rating |
| `src/features/results/components/AffectiveForm.tsx` | Traits rating |
| `src/features/results/components/TeacherComments.tsx` | Comments input |

### Services & Types
| File | Purpose |
|------|---------|
| `src/features/results/types.ts` | Zod schemas, types |
| `src/features/results/score.service.ts` | Score business logic |
| `src/features/results/calculations.ts` | Grade calculations |

### Database
| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Updated with SubjectScore, TermResult models |

---

## 🚫 Constraints

- Follow the mockup EXACTLY for spreadsheet UI
- Run `npx tsc --noEmit` after every TypeScript file edit
- Only perform the work outlined above
- Signal completion using `attempt_completion` tool
- Create `04_result-entry.result.md` file with summary when complete

---

## 📝 Prisma Schema Updates

```prisma
model SubjectScore {
  id          String             @id @default(uuid())
  studentId   String
  student     Student            @relation(fields: [studentId], references: [id])
  termId      String
  term        Term               @relation(fields: [termId], references: [id])
  subjectId   String
  subject     Subject            @relation(fields: [subjectId], references: [id])
  
  // Scores
  ca1         Int                @default(0)
  ca2         Int                @default(0)
  ca3         Int                @default(0)
  exam        Int                @default(0)
  total       Int                // Calculated
  grade       String             // Calculated
  
  // Status
  status      SubjectScoreStatus @default(DRAFT)
  enteredById String
  enteredBy   User               @relation(fields: [enteredById], references: [id])
  submittedAt DateTime?
  approvedById String?
  approvedAt  DateTime?
  rejectedById String?
  rejectedAt  DateTime?
  rejectionReason String?
  
  createdAt   DateTime           @default(now())
  updatedAt   DateTime           @updatedAt
  
  @@unique([studentId, termId, subjectId])
}

model TermResult {
  id          String            @id @default(uuid())
  studentId   String
  student     Student           @relation(fields: [studentId], references: [id])
  termId      String
  term        Term              @relation(fields: [termId], references: [id])
  
  // Aggregated scores
  totalScore  Int
  averageScore Float
  position    Int?
  totalStudents Int?
  
  // Status
  status      TermResultStatus  @default(INCOMPLETE)
  
  // Psychomotor (JSON)
  psychomotor Json?  // { handwriting: 'A', creativeActivities: 'B', ... }
  
  // Affective Domain (JSON)
  affectiveDomain Json?  // { punctuality: 5, attentiveness: 4, ... }
  
  // Comments
  teacherComment String?
  headTeacherComment String?
  
  // Attendance
  daysPresent Int?
  daysAbsent Int?
  timesPresent Int?
  timesSchoolOpened Int?
  
  createdAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt
  
  @@unique([studentId, termId])
}

enum SubjectScoreStatus {
  DRAFT
  SUBMITTED
  APPROVED
  REJECTED
}

enum TermResultStatus {
  INCOMPLETE
  COMPLETE
  PUBLISHED
}
```

---

## 📝 Implementation Notes

### Grade Calculation
```typescript
function calculateGrade(total: number): string {
  if (total >= 80) return 'A';
  if (total >= 70) return 'B';
  if (total >= 60) return 'C';
  if (total >= 50) return 'D';
  return 'F';
}
```

### Bulk Score Submission
```typescript
// POST /api/scores/bulk
{
  termId: string,
  subjectId: string,
  classId: string,
  action: 'draft' | 'submit',
  scores: [
    { studentId: string, ca1: number, ca2: number, ca3: number, exam: number }
  ]
}
```

### Teacher Assignment Check
```typescript
// Verify teacher is assigned to this subject and class
const assignment = await db.subjectAssignment.findFirst({
  where: {
    teacherId: session.user.teacherProfile.id,
    subjectId,
    classes: { has: classId }
  }
});
```

---

*Generated by vibe-orchestrator mode*
