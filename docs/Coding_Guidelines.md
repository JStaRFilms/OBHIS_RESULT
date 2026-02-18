# Coding Guidelines

> **This document is the LAW.** Follow it without exception.

---

## Project: OBHIS Result Management System

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS v4, Prisma, PostgreSQL

---

## 🛑 The Verification Protocol (MANDATORY)

### After EVERY TypeScript/TSX File Edit

```bash
npx tsc --noEmit
```

**If this command fails:**
1. **STOP.** Do not touch another file.
2. Read the error message carefully.
3. Fix the type error.
4. Re-run the command.
5. Only proceed when it passes.

### Before Any Handoff or "Done" Claim

```bash
python scripts/vibe-verify.py
```

All checks must pass. No exceptions.

---

## The Blueprint & Build Protocol

### Phase 1: Blueprint (Before Writing Code)

Before implementing any non-trivial feature:

1. **Context Analysis**
   - Check `docs/features/` for existing implementations
   - Check if existing components/hooks can be reused
   - Identify potential impact on other features

2. **Create the Plan**
   - Create `docs/features/FeatureName.md` with:
     - High-Level Goal
     - Component Breakdown (label Server/Client)
     - Logic & Data Breakdown
     - Step-by-Step Implementation Plan

3. **Get Approval**
   - Present the plan to the user
   - Wait for explicit approval before coding

### Phase 2: Build (Implementation)

1. **Announce**: "Implementing FR-XXX: [Title]"
2. **Reference**: Open the corresponding issue in `docs/issues/`
3. **Implement**: One file at a time
4. **Verify**: `npx tsc --noEmit` after each file
5. **Mark Complete**: Check off acceptance criteria as you complete them
6. **Update Issue**: Edit the issue file to reflect progress

### Phase 3: Finalization

1. Run `python scripts/vibe-verify.py`
2. Update all acceptance criteria checkboxes
3. Generate handoff summary

---

## Full-Stack Type Safety

### The Golden Rule

> If you change the backend, the frontend MUST type-check.  
> If type-check fails, THE CHANGE BROKE SOMETHING.  
> Fix it before moving on.

### How It Works

1. **Prisma/DB Changes** → Regenerate client → Type-check
2. **API Route Changes** → Frontend consumers must type-check
3. **Server Component Changes** → Props must align with parent

### Tools That Help

- **Prisma**: Type-safe database access
- **Server Components**: Backend code returns UI with type safety
- **Zod**: Runtime validation that generates types

---

## Next.js App Router Architecture

### Server vs Client Components

| Use Server Components For | Use Client Components For |
|---------------------------|---------------------------|
| Data fetching | Event handlers (onClick) |
| Database access | useState, useEffect |
| Rendering static content | Browser APIs (localStorage) |
| Accessing backend services | Interactivity |

**Default**: Server Component (no directive)  
**Client**: Add `'use client'` at top of file

### Data Fetching

```tsx
// ✅ GOOD: Fetch in Server Component
async function StudentList() {
  const students = await db.student.findMany();
  return <ul>{students.map(s => <li key={s.id}>{s.name}</li>)}</ul>;
}

// ❌ BAD: useEffect fetching
function StudentList() {
  const [students, setStudents] = useState([]);
  useEffect(() => {
    fetch('/api/students').then(...); // Avoid this
  }, []);
}
```

### Route Structure

```
app/
├── page.tsx              # Home page
├── layout.tsx            # Root layout
├── api/
│   └── [resource]/
│       └── route.ts      # API endpoints
├── (auth)/               # Route group
│   ├── login/page.tsx
│   └── register/page.tsx
├── (dashboard)/          # Role-based dashboards
│   ├── admin/
│   ├── teacher/
│   ├── parent/
│   └── student/
└── results/
    ├── entry/page.tsx
    └── review/page.tsx
```

---

## File Structure (Feature-Sliced)

```
src/
├── app/                    # Next.js App Router
├── features/               # Business domains
│   ├── auth/
│   │   ├── components/     # LoginForm, etc.
│   │   ├── hooks/          # useAuth, useSession
│   │   └── auth.service.ts
│   ├── students/
│   │   ├── components/     # StudentCard, StudentForm
│   │   ├── hooks/          # useStudents
│   │   └── student.service.ts
│   ├── results/
│   │   ├── components/     # ScoreEntryForm, ResultSummary
│   │   ├── hooks/          # useResults
│   │   └── result.service.ts
│   └── reports/
│       ├── components/     # ReportCardViewer
│       └── report.service.ts
├── components/
│   ├── ui/                 # Reusable: Button, Card, Input
│   └── layout/             # Navbar, Sidebar, Footer
├── lib/                    # Utilities
│   ├── db.ts               # Prisma client
│   ├── auth.ts             # Auth utilities
│   └── utils.ts
└── scripts/
    └── vibe-verify.py
```

---

## Component Rules

### The 200-Line Rule

A component file exceeding **200 lines** is a code smell.

**When you hit the limit:**
1. Extract logic into a custom hook
2. Extract sub-components into separate files
3. Move business logic to a service file

### Props & Types

```tsx
// ✅ GOOD: Interface for props
interface StudentCardProps {
  student: Student;
  onEdit?: (id: string) => void;
}

function StudentCard({ student, onEdit }: StudentCardProps) {
  // ...
}

// ❌ BAD: No types
function StudentCard(props) {
  const student = props.student; // No type safety
}
```

### Custom Hooks

Extract stateful logic into hooks:

```tsx
// hooks/useStudents.ts
export function useStudents(classId?: string) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchStudents(classId).then(setStudents).finally(() => setLoading(false));
  }, [classId]);
  
  return { students, loading };
}
```

---

## Styling (Tailwind CSS v4)

### Setup

```css
/* globals.css */
@import "tailwindcss";

@theme {
  --color-background: #ffffff;
  --color-foreground: #0b1221;
  --color-border: #e5e7eb;
  --color-ring: #3b82f6;
  
  /* OBHIS Brand colors */
  --color-primary: #22c55e;     /* Green - school color */
  --color-secondary: #3b82f6;   /* Blue */
  
  /* Grade colors */
  --color-grade-a: #22c55e;
  --color-grade-b: #3b82f6;
  --color-grade-c: #eab308;
  --color-grade-d: #f97316;
  --color-grade-f: #ef4444;
}

@theme .dark {
  --color-background: #0b1221;
  --color-foreground: #f3f4f6;
  --color-border: #374151;
}
```

### Rules

1. **Utility-first**: Apply Tailwind classes in JSX
2. **No custom CSS**: Unless absolutely necessary
3. **Dark mode**: Use `dark:` prefix, controlled by `.dark` class
4. **Tokens**: Define in `@theme`, not `tailwind.config`

---

## Backend / API Design

### Service Layer Pattern

```
Route Handler (route.ts)     →  Controller (parse, respond)
         ↓
Service (*.service.ts)       →  Business logic
         ↓
Database (Prisma)            →  Data access
```

### Example

```tsx
// app/api/students/route.ts (Controller)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const classId = searchParams.get('classId');
  const students = await studentService.getStudents(classId);
  return NextResponse.json({ data: students });
}

export async function POST(request: Request) {
  const body = await request.json();
  const validated = createStudentSchema.parse(body);
  const student = await studentService.createStudent(validated);
  return NextResponse.json({ data: student }, { status: 201 });
}

// features/students/student.service.ts (Service)
export const studentService = {
  async getStudents(classId?: string | null) {
    return db.student.findMany({
      where: classId ? { currentClass: classId } : undefined,
      include: { parents: true }
    });
  },
  async createStudent(data: CreateStudentInput) {
    return db.student.create({ data });
  }
};
```

### Validation with Zod

```tsx
import { z } from 'zod';

// Score validation (CRITICAL - must match grading structure)
export const subjectScoreSchema = z.object({
  ca1: z.number().min(0).max(20),
  ca2: z.number().min(0).max(20),
  ca3: z.number().min(0).max(20),
  exam: z.number().min(0).max(40),
});

export const createStudentSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  middleName: z.string().optional(),
  dateOfBirth: z.string().transform(str => new Date(str)),
  gender: z.enum(['MALE', 'FEMALE']),
  currentClass: z.string().min(1),
  house: z.enum(['PURPLE', 'RED', 'BLUE', 'GREEN', 'YELLOW']),
});

export type CreateStudentInput = z.infer<typeof createStudentSchema>;
```

**All inputs must be validated. No exceptions.**

---

## Database Rules (Prisma)

### After Schema Changes

```bash
npx prisma generate    # Regenerate client
npx prisma migrate dev --name describe_change  # Create migration
```

### Score Calculation Pattern

```typescript
// Calculate total and grade
function calculateScoreResult(scores: { ca1: number; ca2: number; ca3: number; exam: number }) {
  const total = scores.ca1 + scores.ca2 + scores.ca3 + scores.exam;
  const grade = calculateGrade(total);
  return { total, grade };
}

function calculateGrade(score: number): string {
  if (score >= 80) return 'A';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}
```

### Subject-Centric Score Entry Pattern

> **CRITICAL**: The result entry system follows a **Subject-Centric** approach.
> 
> See [`docs/design/Result_Management_Logic.md`](design/Result_Management_Logic.md) for full details.

```typescript
// ✅ CORRECT: Subject-Centric Entry
// Teacher selects subject + class, enters scores for ALL students
async function enterSubjectScores(
  teacherId: string,
  subjectId: string,
  classId: string,
  termId: string,
  scores: Array<{ studentId: string; ca1: number; ca2: number; ca3: number; exam: number }>
) {
  // 1. Verify teacher is assigned to this subject/class
  const assignment = await db.subjectAssignment.findFirst({
    where: {
      teacherId,
      subjectId,
      classes: { has: classId }
    }
  });
  
  if (!assignment) {
    throw new Error('Teacher not assigned to this subject/class');
  }
  
  // 2. Bulk upsert scores
  const result = await db.$transaction(
    scores.map(s =>
      db.subjectScore.upsert({
        where: {
          studentId_termId_subjectId: {
            studentId: s.studentId,
            termId,
            subjectId
          }
        },
        create: {
          studentId: s.studentId,
          termId,
          subjectId,
          ca1: s.ca1,
          ca2: s.ca2,
          ca3: s.ca3,
          exam: s.exam,
          total: s.ca1 + s.ca2 + s.ca3 + s.exam,
          grade: calculateGrade(s.ca1 + s.ca2 + s.ca3 + s.exam),
          status: 'DRAFT',
          enteredById: teacherId
        },
        update: {
          ca1: s.ca1,
          ca2: s.ca2,
          ca3: s.ca3,
          exam: s.exam,
          total: s.ca1 + s.ca2 + s.ca3 + s.exam,
          grade: calculateGrade(s.ca1 + s.ca2 + s.ca3 + s.exam)
        }
      })
    )
  );
  
  return result;
}

// ❌ WRONG: Student-Centric Entry
// Do NOT build interfaces where teacher selects student and enters all subjects
async function enterStudentScores_WRONG(
  teacherId: string,
  studentId: string,
  scores: Array<{ subjectId: string; ca1: number; ca2: number; ca3: number; exam: number }>
) {
  // This is WRONG - teachers can only enter scores for subjects they teach
  // They cannot enter scores for all subjects for a student
  throw new Error('Student-centric entry is not supported');
}
```

### Data Model for Subject-Centric Entry

```prisma
// Primary entry point - SubjectScore
model SubjectScore {
  id          String   @id @default(uuid())
  studentId   String
  student     Student  @relation(...)
  termId      String
  term        Term     @relation(...)
  subjectId   String
  subject     Subject  @relation(...)
  
  // Scores
  ca1         Int      @default(0)  // Max 20
  ca2         Int      @default(0)  // Max 20
  ca3         Int      @default(0)  // Max 20
  exam        Int      @default(0)  // Max 40
  total       Int      // Calculated: ca1 + ca2 + ca3 + exam
  grade       String   // Calculated from total
  
  // Status (per subject)
  status      SubjectScoreStatus @default(DRAFT)
  enteredById String
  enteredBy   User     @relation(...)
  approvedById String?
  approvedAt  DateTime?
  rejectedById String?
  rejectedAt  DateTime?
  rejectionReason String?
  
  @@unique([studentId, termId, subjectId])
}

// Aggregated result - TermResult
model TermResult {
  id          String   @id @default(uuid())
  studentId   String
  student     Student  @relation(...)
  termId      String
  term        Term     @relation(...)
  
  // Aggregated scores (calculated from SubjectScore)
  totalScore  Int
  averageScore Float
  position    Int?
  totalStudents Int?
  
  // Status (aggregated)
  status      TermResultStatus @default(INCOMPLETE)
  
  // Psychomotor & Affective (entered by Form Teacher)
  psychomotor Json?
  affectiveDomain Json?
  teacherComment String?
  headTeacherComment String?
  
  @@unique([studentId, termId])
}

enum SubjectScoreStatus {
  DRAFT      // Teacher is entering
  SUBMITTED  // Submitted for approval
  APPROVED   // Admin approved
  REJECTED   // Admin rejected
}

enum TermResultStatus {
  INCOMPLETE // Not all subjects submitted
  COMPLETE   // All subjects approved
  PUBLISHED  // Visible to parents
}
```

---

## Role-Based Access Control (RBAC)

### Permission Checks

```typescript
// middleware/auth.ts
export function requireRole(allowedRoles: UserRole[]) {
  return async function(request: NextRequest) {
    const session = await getSession();
    if (!session || !allowedRoles.includes(session.user.role)) {
      return NextResponse.redirect('/unauthorized');
    }
    return NextResponse.next();
  };
}

// Usage in route handlers
export const GET = requireRole(['ADMIN', 'TEACHER'])(async (request) => {
  // Handler code
});
```

### Role Hierarchy

| Role | Access Level |
|------|--------------|
| ADMIN | Full access to all features |
| TEACHER | Assigned classes, result entry, own comments |
| PARENT | Own children's results only |
| STUDENT | Own results only (published only) |

---

## Recovery Protocol

If you break something:

```bash
# See what changed
git status
git diff

# Revert a specific file
git checkout -- path/to/file.tsx

# Save changes and revert
git stash

# Restore saved changes
git stash pop
```

---

## Quick Reference

| Command | When to Run |
|---------|-------------|
| `npx tsc --noEmit` | After every TS/TSX edit |
| `python scripts/vibe-verify.py` | Before handoff |
| `python scripts/vibe-verify.py --quick` | Quick check (no build) |
| `npm run lint` | Check code style |
| `npm run build` | Full production build |
| `npx prisma generate` | After schema changes |
| `npx prisma migrate dev` | Apply DB migrations |
| `npx prisma studio` | Open database GUI |