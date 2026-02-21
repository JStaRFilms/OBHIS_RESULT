# Task: Student Management (FR-005, FR-006, FR-007, FR-008, FR-009)

**Session ID:** orch-20260216-obhis-genesis
**Source:** Orchestrator - Build Phase 3
**Context:** Implement student management system for OBHIS
**Priority:** P0
**Dependencies:** 01_auth-foundation.task.md (COMPLETED)
**Created At:** 2026-02-18

---

## 📋 Objective

Implement the complete student management system including:
- FR-005: Student Registration
- FR-006: Auto-Generate Registration Number
- FR-007: Student Profile Management
- FR-008: Parent-Student Linking
- FR-009: Student Search & Filtering

---

## 🎯 Scope

**In Scope:**
- Student list page at `/admin/students`
- Student registration page at `/admin/students/new`
- Student profile page at `/admin/students/[id]`
- Auto-generated registration numbers (OBHS/YEAR/SERIAL)
- Parent-student linking functionality
- Search and filtering (by name, regNo, class, house, status)
- API routes for CRUD operations
- Prisma schema updates for Student, Parent, StudentParent models

**Out of Scope:**
- FR-010: Bulk Student Import (Future)
- FR-011: Class Promotion Workflow (Future)
- Photo upload (can be added later)

---

## 📚 Context

### Mockup References
- Student List: [`docs/mockups/student-list.html`](docs/mockups/student-list.html)
- Student Registration: [`docs/mockups/student-registration.html`](docs/mockups/student-registration.html)

### Registration Number Format
```
OBHS/YYYY/NN
Example: OBHS/2021/01, OBHS/2021/02, etc.
```

### Key Classes (from existing data)
- Junior Secondary: JSS 1 Gold, JSS 1 Silver, JSS 2 Gold
- Senior Secondary: SSS 1 Science, SSS 1 Art

### House Colors
- YELLOW, BLUE, RED, GREEN, PURPLE

---

## ✅ Definition of Done

### FR-005: Student Registration
- [ ] Registration form exists at `/admin/students/new`
- [ ] Form captures: firstName, lastName, middleName, DOB, gender
- [ ] Form captures: currentClass, house
- [ ] Form captures guardian info (name, phone, email, relationship)
- [ ] All required fields validated before submission
- [ ] Success feedback shown after registration

### FR-006: Auto-Generate Registration Number
- [ ] Registration number format: OBHS/YYYY/NN
- [ ] Serial numbers are sequential per year
- [ ] Serial numbers are zero-padded to 2 digits
- [ ] No duplicate registration numbers can exist

### FR-007: Student Profile Management
- [ ] Student profile page shows all student details
- [ ] Profile organized into logical sections
- [ ] Edit mode available for each section
- [ ] Changes validated before saving
- [ ] Success/error feedback after save

### FR-008: Parent-Student Linking
- [ ] Admin can link existing parent to student
- [ ] Relationship type selectable (Father, Mother, Guardian, Other)
- [ ] Primary contact can be designated
- [ ] Only one parent can be primary per student
- [ ] Duplicate link prevented

### FR-009: Student Search & Filtering
- [ ] Search input filters students as user types
- [ ] Search matches first name, last name, middle name, reg number
- [ ] Search is case-insensitive
- [ ] Filter by class available
- [ ] Filter by house available
- [ ] Filter by status available
- [ ] Pagination for large result sets

---

## 📁 Expected Artifacts

### Pages
| File | Purpose |
|------|---------|
| `src/app/admin/students/page.tsx` | Student list with search/filter |
| `src/app/admin/students/new/page.tsx` | Registration form |
| `src/app/admin/students/[id]/page.tsx` | Student profile view/edit |

### API Routes
| File | Purpose |
|------|---------|
| `src/app/api/students/route.ts` | GET (list), POST (create) |
| `src/app/api/students/[id]/route.ts` | GET, PATCH, DELETE |
| `src/app/api/students/[id]/parents/route.ts` | Parent linking |
| `src/app/api/parents/route.ts` | Parent CRUD |

### Services & Types
| File | Purpose |
|------|---------|
| `src/features/students/student.service.ts` | Business logic |
| `src/features/students/types.ts` | Zod schemas, types |
| `src/features/students/regNo.ts` | Registration number generation |

### Database
| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Updated with Student, Parent, StudentParent models |

---

## 🚫 Constraints

- Follow the mockups EXACTLY for UI
- Run `npx tsc --noEmit` after every TypeScript file edit
- Only perform the work outlined above
- Signal completion using `attempt_completion` tool
- Create `02_student-management.result.md` file with summary when complete

---

## 📝 Prisma Schema Updates

```prisma
model Student {
  id              String   @id @default(uuid())
  regNo           String   @unique
  firstName       String
  lastName        String
  middleName      String?
  dateOfBirth     DateTime
  gender          Gender
  currentClass    String
  house           House
  address         String?
  bloodGroup      String?
  medicalConditions String?
  isActive        Boolean  @default(true)
  admissionSession String
  userId          String?  // Link to User for student portal access
  user            User?    @relation(fields: [userId], references: [id])
  parents         StudentParent[]
  results         TermResult[]
  scores          SubjectScore[]
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model Parent {
  id        String   @id @default(uuid())
  userId    String   @unique
  user      User     @relation(fields: [userId], references: [id])
  phone     String?
  address   String?
  children  StudentParent[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model StudentParent {
  id           String             @id @default(uuid())
  studentId    String
  student      Student            @relation(fields: [studentId], references: [id])
  parentId     String
  parent       Parent             @relation(fields: [parentId], references: [id])
  relationship ParentRelationship
  isPrimary    Boolean            @default(false)
  
  @@unique([studentId, parentId])
}

enum Gender {
  MALE
  FEMALE
}

enum House {
  YELLOW
  BLUE
  RED
  GREEN
  PURPLE
}

enum ParentRelationship {
  FATHER
  MOTHER
  GUARDIAN
  OTHER
}
```

---

## 📝 Implementation Notes

### Registration Number Generation
```typescript
// Extract year from session (e.g., "2021/2022" → "2021")
const year = admissionSession.split('/')[0];

// Find highest serial for this year
const lastStudent = await db.student.findFirst({
  where: { regNo: { startsWith: `OBHS/${year}/` } },
  orderBy: { regNo: 'desc' }
});

// Format: OBHS/2021/01
const serial = lastStudent ? parseInt(lastStudent.regNo.split('/')[2]) + 1 : 1;
const regNo = `OBHS/${year}/${serial.toString().padStart(2, '0')}`;
```

### Search Query Pattern
```typescript
const where: Prisma.StudentWhereInput = {
  AND: [
    query ? {
      OR: [
        { firstName: { contains: query, mode: 'insensitive' } },
        { lastName: { contains: query, mode: 'insensitive' } },
        { middleName: { contains: query, mode: 'insensitive' } },
        { regNo: { contains: query, mode: 'insensitive' } }
      ]
    } : {},
    classFilter ? { currentClass: classFilter } : {},
    houseFilter ? { house: houseFilter as House } : {},
    status ? { isActive: status === 'active' } : {}
  ]
};
```

---

*Generated by vibe-orchestrator mode*
