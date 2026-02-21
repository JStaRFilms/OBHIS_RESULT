# Builder Prompt

## Project: OBHIS Result Management System

This document provides special instructions for the Builder agent (vibe-code) when implementing this project.

---

## Stack-Specific Instructions

### Next.js 15 App Router
- Use Server Components by default for data fetching
- Add `'use client'` only for interactive components
- Use Route Handlers for webhooks and external integrations only
- Implement loading.tsx and error.tsx for each route segment

### Convex (Backend/Database/Auth)
- Schema is defined in `convex/schema.ts`
- Run `npx convex dev` during development for hot-reload
- Use queries for data fetching, mutations for writes
- Real-time subscriptions with `useQuery` hook
- Authentication via Convex Auth with Clerk

### Authentication
- Convex Auth with Clerk for secure authentication
- Middleware for route protection
- Role-based dashboard routing
- Session context via `useAuth` hook from Convex

### PDF Generation
- Use Puppeteer for report card generation
- HTML template must match existing Excel format exactly
- Store generated PDFs in Convex file storage or cloud storage

---

## MUS Priority Order

Implement in this order for Minimum Usable State:

### Phase 1: Foundation (Weeks 1-2)
1. **FR-001** - Email-based Login
2. **FR-002** - Role-Based Dashboard Routing
3. **FR-003** - Session Management
4. **FR-044** - User Management
5. **FR-047** - System Configuration

### Phase 2: Student Management (Week 3)
6. **FR-005** - Student Registration
7. **FR-006** - Auto-Generate Registration Number
8. **FR-007** - Student Profile Management
9. **FR-008** - Parent-Student Linking
10. **FR-009** - Student Search & Filtering

### Phase 3: Academic Structure (Week 3)
11. **FR-012** - Academic Session Management
12. **FR-013** - Term Management
13. **FR-014** - Subject Management
14. **FR-015** - Subject-Teacher Assignment
15. **FR-016** - Grading Scale Configuration

### Phase 4: Result Entry (Weeks 4-5)
16. **FR-017** - Score Entry Form
17. **FR-018** - Auto-Calculation of Totals & Grades
18. **FR-019** - Psychomotor Skills Assessment
19. **FR-020** - Affective Domain Assessment
20. **FR-021** - Teacher Comments
21. **FR-022** - Draft/Submit Workflow

### Phase 5: Approval & Publishing (Week 6)
22. **FR-024** - Admin Approval Queue
23. **FR-025** - Result Review Interface
24. **FR-026** - Approve/Reject Results
25. **FR-027** - Position Calculation
26. **FR-028** - Publish Results

### Phase 6: Report Cards (Week 7)
27. **FR-030** - PDF Report Card Generation
28. **FR-031** - Report Card Preview
29. **FR-033** - Head Teacher Comments

### Phase 7: Portals (Week 8)
30. **FR-034** - Parent Dashboard
31. **FR-035** - Student Dashboard

### Phase 8: Teacher & Parent Management (Week 3)
32. **FR-045** - Teacher Management
33. **FR-046** - Parent Management

---

## Special Considerations

### Score Validation (CRITICAL)
- CA1, CA2, CA3: 0-20 range
- Exam: 0-40 range
- Total: 0-100 range
- Grade: A (80-100), B (70-79), C (60-69), D (50-59), F (0-49)

### Position Calculation (CRITICAL)
- Handle ties: both students get same position
- Next position after tie is skipped (e.g., 1, 1, 3)
- Calculate per-class, not school-wide
- Recalculate when any result in class changes

### Report Card Format (CRITICAL)
- Must match existing Excel format EXACTLY
- Include: School header, student info, scores table, psychomotor, affective, attendance, comments
- Use the exact subject names from the plan

### Role-Based Access
- ADMIN: Full access to all features
- TEACHER: Assigned classes only, result entry
- PARENT: Own children's published results only
- STUDENT: Own published results only

### Database Constraints
- Registration numbers must be unique
- Email addresses must be unique
- Staff IDs must be unique
- Only one session/term can be "current"

---

## Key Files to Create First

```
src/
├── app/
│   ├── layout.tsx              # Root layout with ConvexProvider
│   ├── page.tsx                # Landing/redirect page
│   ├── login/page.tsx          # Login page
│   ├── admin/
│   │   ├── page.tsx            # Admin dashboard
│   │   ├── students/
│   │   ├── sessions/
│   │   └── results/
│   ├── teacher/
│   │   ├── page.tsx            # Teacher dashboard
│   │   └── results/
│   ├── parent/
│   │   └── page.tsx            # Parent dashboard
│   └── student/
│       └── page.tsx            # Student dashboard
├── convex/
│   ├── schema.ts               # Database schema
│   ├── users.ts                # User queries/mutations
│   ├── students.ts             # Student queries/mutations
│   ├── sessions.ts             # Academic session functions
│   ├── scores.ts               # Score entry functions
│   └── auth.config.ts          # Auth configuration
├── lib/
│   ├── auth.ts                 # Auth utilities
│   └── utils.ts                # Helper functions
└── middleware.ts               # Auth middleware
```

---

## Warnings & Gotchas

1. **Do not skip the Convex schema setup** - All features depend on the database
2. **Verify TypeScript after every file** - Run `npx tsc --noEmit`
3. **Score validation is strict** - Invalid scores break the grading logic
4. **Position calculation requires all class results** - Handle partial data gracefully
5. **Report card format is critical** - Stakeholders expect exact match to current Excel
6. **Convex is real-time** - Use `useQuery` for live data updates

---

## Testing Checklist

Before claiming completion of any FR:
- [ ] TypeScript compiles without errors
- [ ] Lint passes without warnings
- [ ] Feature works for all relevant roles
- [ ] Error states handled gracefully
- [ ] Mobile responsive (test at 375px width)

---

*Generated by VibeCode Genesis V3*

## Mandatory Mockup-Driven Implementation
The `/docs/mockups` folder is the **UNQUESTIONABLE source of truth** for all front-end UI/UX.
You must NOT deviate from the layout, color palette, typography, or component structure defined in the mockups.
Before implementing any page, open the corresponding mockup file and replicate it exactly.