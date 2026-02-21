# Task: Academic Structure (FR-012, FR-013, FR-014, FR-015, FR-016)

**Session ID:** orch-20260216-obhis-genesis
**Source:** Orchestrator - Build Phase 4
**Context:** Implement academic structure management for OBHIS
**Priority:** P0
**Dependencies:** 02_student-management.task.md (COMPLETED)
**Created At:** 2026-02-18

---

## 📋 Objective

Implement the complete academic structure system including:
- FR-012: Academic Session Management
- FR-013: Term Management
- FR-014: Subject Management
- FR-015: Subject-Teacher Assignment
- FR-016: Grading Scale Configuration

---

## 🎯 Scope

**In Scope:**
- Academic setup page at `/admin/academic-setup`
- Session CRUD (create, read, update, delete)
- Term CRUD within sessions
- Subject management with categories
- Subject-Teacher assignment (both subject-based and class-based)
- Grading scale configuration
- API routes for all operations
- Prisma schema updates

**Out of Scope:**
- Class promotion workflow (FR-011)
- Bulk operations beyond assignment
- Historical data migration

---

## 📚 Context

### Mockup Reference
The academic setup page MUST match [`docs/mockups/academic-setup.html`](docs/mockups/academic-setup.html):
- Current Session card with session/term display
- Classes card with student counts
- Grading Scheme card with grade ranges
- Subject Management grid

### Default Grading Scale
| Range | Grade | Remark |
|-------|-------|--------|
| 80-100 | A | Excellent |
| 70-79 | B | Very Good |
| 60-69 | C | Good |
| 50-59 | D | Average |
| 0-49 | F | Fail |

### Subject Categories
- CORE (Mathematics, English, etc.)
- ELECTIVE (French, etc.)
- VOCATIONAL (Pre-Vocational Studies, etc.)
- SPECIAL (Hand Writing, etc.)

### Assessment Weights
- CA1: 20 max
- CA2: 20 max
- CA3: 20 max
- Exam: 40 max
- Total: 100

---

## ✅ Definition of Done

### FR-012: Academic Session Management
- [ ] Admin can create new academic session
- [ ] Admin can edit session details
- [ ] Admin can set current session (only one active)
- [ ] Session list shows all sessions with status
- [ ] Cannot delete session with existing results
- [ ] Current session is clearly indicated in UI

### FR-013: Term Management
- [ ] Admin can create terms within a session
- [ ] Each term has name (First, Second, Third)
- [ ] Term has start date, end date, next term date
- [ ] Admin can set current term (only one active)
- [ ] Cannot create duplicate term names in same session

### FR-014: Subject Management
- [ ] Admin can create new subjects
- [ ] Subject has name, code, and category
- [ ] Subject has configurable max scores for CA1, CA2, CA3, Exam
- [ ] Subject list shows all subjects with categories
- [ ] Admin can deactivate subjects
- [ ] Subject code is unique

### FR-015: Subject-Teacher Assignment
- [ ] Admin can assign subject to teacher with multiple classes
- [ ] Admin can assign multiple subjects to teacher for one class (bulk)
- [ ] "Select All Subjects" option for class teachers
- [ ] Teacher can view their assigned subjects
- [ ] Assignments are session-specific

### FR-016: Grading Scale Configuration
- [ ] Admin can create grading scales
- [ ] Scale has name and applicable classes
- [ ] Scale has multiple grade ranges (A, B, C, D, F)
- [ ] Each grade range has min/max score and remark
- [ ] Scores automatically map to correct grade

---

## 📁 Expected Artifacts

### Pages
| File | Purpose |
|------|---------|
| `src/app/admin/academic-setup/page.tsx` | Main academic setup page |
| `src/app/admin/subjects/page.tsx` | Subject management |
| `src/app/admin/teachers/[id]/assignments/page.tsx` | Teacher assignments |

### API Routes
| File | Purpose |
|------|---------|
| `src/app/api/sessions/route.ts` | Session CRUD |
| `src/app/api/sessions/[id]/route.ts` | Single session operations |
| `src/app/api/terms/route.ts` | Term CRUD |
| `src/app/api/terms/[id]/route.ts` | Single term operations |
| `src/app/api/subjects/route.ts` | Subject CRUD |
| `src/app/api/subjects/[id]/route.ts` | Single subject operations |
| `src/app/api/teachers/[id]/assignments/route.ts` | Teacher assignments |
| `src/app/api/grading-scales/route.ts` | Grading scale CRUD |

### Services & Types
| File | Purpose |
|------|---------|
| `src/features/academic/types.ts` | Zod schemas, types |
| `src/features/academic/session.service.ts` | Session business logic |
| `src/features/academic/term.service.ts` | Term business logic |
| `src/features/academic/subject.service.ts` | Subject business logic |
| `src/features/academic/grading.service.ts` | Grade calculation logic |

### Database
| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Updated with AcademicSession, Term, Subject, SubjectAssignment, GradingScale, GradeRange |

---

## 🚫 Constraints

- Follow the mockup EXACTLY for UI
- Run `npx tsc --noEmit` after every TypeScript file edit
- Only perform the work outlined above
- Signal completion using `attempt_completion` tool
- Create `03_academic-structure.result.md` file with summary when complete

---

## 📝 Prisma Schema Updates

```prisma
model AcademicSession {
  id        String   @id @default(uuid())
  name      String   @unique  // e.g., "2022/2023"
  startDate DateTime
  endDate   DateTime
  isCurrent Boolean  @default(false)
  terms     Term[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Term {
  id             String   @id @default(uuid())
  sessionId      String
  session        AcademicSession @relation(fields: [sessionId], references: [id])
  name           TermName        // FIRST, SECOND, THIRD
  startDate      DateTime
  endDate        DateTime
  nextTermBegins DateTime?
  isCurrent      Boolean  @default(false)
  results        TermResult[]
  scores         SubjectScore[]
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  
  @@unique([sessionId, name])
}

enum TermName {
  FIRST
  SECOND
  THIRD
}

model Subject {
  id           String         @id @default(uuid())
  name         String         @unique
  code         String         @unique
  category     SubjectCategory
  ca1MaxScore  Int            @default(20)
  ca2MaxScore  Int            @default(20)
  ca3MaxScore  Int            @default(20)
  examMaxScore Int            @default(40)
  isActive     Boolean        @default(true)
  assignments  SubjectAssignment[]
  scores       SubjectScore[]
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt
}

enum SubjectCategory {
  CORE
  ELECTIVE
  VOCATIONAL
  SPECIAL
}

model SubjectAssignment {
  id        String   @id @default(uuid())
  teacherId String
  teacher   Teacher  @relation(fields: [teacherId], references: [id])
  subjectId String
  subject   Subject  @relation(fields: [subjectId], references: [id])
  sessionId String
  session   AcademicSession @relation(fields: [sessionId], references: [id])
  classes   String[]  // Array of class names
  
  @@unique([teacherId, subjectId, sessionId])
}

model Teacher {
  id          String   @id @default(uuid())
  userId      String   @unique
  user        User     @relation(fields: [userId], references: [id])
  staffId     String   @unique
  subjects    SubjectAssignment[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model GradingScale {
  id               String   @id @default(uuid())
  name             String
  applicableClasses String[]
  ranges           GradeRange[]
  isDefault        Boolean  @default(false)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}

model GradeRange {
  id        String        @id @default(uuid())
  scaleId   String
  scale     GradingScale  @relation(fields: [scaleId], references: [id])
  grade     String        // A, B, C, D, F
  minScore  Int
  maxScore  Int
  remark    String
}
```

---

## 📝 Implementation Notes

### Session/Term Current Logic
```typescript
// When setting a session as current, unset others
if (isCurrent) {
  await db.academicSession.updateMany({
    where: { isCurrent: true },
    data: { isCurrent: false }
  });
}
```

### Grade Calculation
```typescript
function calculateGrade(score: number, ranges: GradeRange[]): { grade: string; remark: string } {
  const range = ranges.find(r => score >= r.minScore && score <= r.maxScore);
  return range ? { grade: range.grade, remark: range.remark } : { grade: 'F', remark: 'Fail' };
}
```

### Default Subjects to Seed
```typescript
const defaultSubjects = [
  { name: 'Mathematics', code: 'MATH', category: 'CORE' },
  { name: 'English Language', code: 'ENG', category: 'CORE' },
  { name: 'Basic Science & Tech', code: 'BST', category: 'CORE' },
  { name: 'Christian Religious Studies', code: 'CRS', category: 'CORE' },
  { name: 'Pre-Vocational Studies', code: 'PVS', category: 'VOCATIONAL' },
  { name: 'French', code: 'FRE', category: 'ELECTIVE' },
  { name: 'Hand Writing', code: 'HW', category: 'SPECIAL' },
];
```

---

*Generated by vibe-orchestrator mode*
