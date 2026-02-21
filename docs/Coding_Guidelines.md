# Coding Guidelines

> **This document is the LAW.** Follow it without exception.

---

## Project: OBHIS Result Management System

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS v4, Convex (backend/database/auth)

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

- **Convex**: Type-safe real-time database with queries and mutations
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

### Convex Function Pattern

```
Convex Query/Mutation        →  Real-time data fetching & mutations
         ↓
convex/ functions            →  Business logic with type safety
         ↓
Convex Database              →  Real-time synced data
```

### Example

```tsx
// convex/students.ts (Convex Functions)
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getAll = query({
  args: { classId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.classId) {
      return await ctx.db
        .query("students")
        .withIndex("by_class", (q) => q.eq("currentClass", args.classId))
        .collect();
    }
    return await ctx.db.query("students").collect();
  },
});

export const create = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    currentClass: v.string(),
    // ... other fields
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("students", args);
  },
});

// In Client Component
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

function StudentList() {
  const students = useQuery(api.students.getAll, { classId: "JSS1" });
  const createStudent = useMutation(api.students.create);
  // ...
}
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

## Database Rules (Convex)

### Schema Definition

```typescript
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  students: defineTable({
    regNo: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    currentClass: v.string(),
    // ... other fields
  }).index("by_regNo", ["regNo"])
    .index("by_class", ["currentClass"]),
  
  subjectScores: defineTable({
    studentId: v.id("students"),
    termId: v.id("terms"),
    subjectId: v.id("subjects"),
    ca1: v.number(),
    ca2: v.number(),
    ca3: v.number(),
    exam: v.number(),
    total: v.number(),
    grade: v.string(),
    status: v.string(),
  }).index("by_student_term_subject", ["studentId", "termId", "subjectId"]),
});
```

### After Schema Changes

```bash
npx convex dev    # Push schema changes and generate types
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
// convex/scores.ts - ✅ CORRECT: Subject-Centric Entry
// Teacher selects subject + class, enters scores for ALL students
import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const enterSubjectScores = mutation({
  args: {
    teacherId: v.id("teachers"),
    subjectId: v.id("subjects"),
    classId: v.string(),
    termId: v.id("terms"),
    scores: v.array(v.object({
      studentId: v.id("students"),
      ca1: v.number(),
      ca2: v.number(),
      ca3: v.number(),
      exam: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    // 1. Verify teacher is assigned to this subject/class
    const assignment = await ctx.db
      .query("subjectAssignments")
      .withIndex("by_teacher_subject", (q) => 
        q.eq("teacherId", args.teacherId).eq("subjectId", args.subjectId)
      )
      .first();
    
    if (!assignment || !assignment.classes.includes(args.classId)) {
      throw new Error("Teacher not assigned to this subject/class");
    }
    
    // 2. Bulk upsert scores
    const results = [];
    for (const s of args.scores) {
      const total = s.ca1 + s.ca2 + s.ca3 + s.exam;
      const grade = calculateGrade(total);
      
      // Check if score exists
      const existing = await ctx.db
        .query("subjectScores")
        .withIndex("by_student_term_subject", (q) => 
          q.eq("studentId", s.studentId)
           .eq("termId", args.termId)
           .eq("subjectId", args.subjectId)
        )
        .first();
      
      if (existing) {
        await ctx.db.patch(existing._id, {
          ca1: s.ca1, ca2: s.ca2, ca3: s.ca3, exam: s.exam,
          total, grade,
        });
        results.push(existing._id);
      } else {
        const id = await ctx.db.insert("subjectScores", {
          studentId: s.studentId,
          termId: args.termId,
          subjectId: args.subjectId,
          ca1: s.ca1, ca2: s.ca2, ca3: s.ca3, exam: s.exam,
          total, grade,
          status: "DRAFT",
          enteredById: args.teacherId,
        });
        results.push(id);
      }
    }
    
    return results;
  },
});

// ❌ WRONG: Student-Centric Entry
// Do NOT build interfaces where teacher selects student and enters all subjects
```

### Data Model for Subject-Centric Entry

```typescript
// convex/schema.ts - Primary entry point: subjectScores table
subjectScores: defineTable({
  studentId: v.id("students"),
  termId: v.id("terms"),
  subjectId: v.id("subjects"),
  
  // Scores
  ca1: v.number(),      // Max 20
  ca2: v.number(),      // Max 20
  ca3: v.number(),      // Max 20
  exam: v.number(),     // Max 40
  total: v.number(),    // Calculated: ca1 + ca2 + ca3 + exam
  grade: v.string(),    // Calculated from total
  
  // Status (per subject)
  status: v.string(),   // "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED"
  enteredById: v.id("users"),
  approvedById: v.optional(v.id("users")),
  approvedAt: v.optional(v.number()),
  rejectedById: v.optional(v.id("users")),
  rejectedAt: v.optional(v.number()),
  rejectionReason: v.optional(v.string()),
}).index("by_student_term_subject", ["studentId", "termId", "subjectId"]);

// Aggregated result: termResults table
termResults: defineTable({
  studentId: v.id("students"),
  termId: v.id("terms"),
  
  // Aggregated scores (calculated from subjectScores)
  totalScore: v.number(),
  averageScore: v.number(),
  position: v.optional(v.number()),
  totalStudents: v.optional(v.number()),
  
  // Status (aggregated)
  status: v.string(),  // "INCOMPLETE" | "COMPLETE" | "PUBLISHED"
  
  // Psychomotor & Affective (entered by Form Teacher)
  psychomotor: v.optional(v.object({...})),
  affectiveDomain: v.optional(v.object({...})),
  teacherComment: v.optional(v.string()),
  headTeacherComment: v.optional(v.string()),
}).index("by_student_term", ["studentId", "termId"]);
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
| `npx convex dev` | Start Convex dev + push schema |
| `npx convex deploy` | Deploy to production |