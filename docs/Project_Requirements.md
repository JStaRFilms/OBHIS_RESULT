# Project Requirements Document

## Project Overview

**Name:** OBHIS Result Management System (OBHIS-RMS)  
**Mission:** A comprehensive result management system for Olive Blessed Hands International School that digitizes score entry, report card generation, and performance analytics.  
**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS v4, Prisma ORM, PostgreSQL, Puppeteer (PDF), Zustand (State)

---

## System Context

### School Information
- **School:** Olive Blessed Hands International School
- **Location:** Plot 1 Collins Street, Federal Housing Estate M
- **Contact:** obhschool@gmail.com, +234-803-445-8352

### Target Users
| Role | Description |
|------|-------------|
| **Admin** | School administrators with full system access |
| **Teacher** | Class teachers who input scores and comments |
| **Parent** | Guardians who view their children's results |
| **Student** | Students who view their own published results |

### Key Classes (as per existing data)
- OLIVE PEAK, OLIVE HEIGHTS, OLIVE SUMMIT, OLIVE SUMMIT II
- OLIVE CROWN, OLIVE GLORY, OLIVE DELIGHT, OLIVE VIRTUE
- OLIVE VISION, OLIVE WISDOM, OLIVE DREAM, OLIVE SPLENDOUR

---

## Functional Requirements

### Module 1: Authentication & Authorization

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-001 | Email-based Login | As a user, I want to log in with my email and password, so that I can access the system securely. | MUS |
| FR-002 | Role-Based Dashboard Routing | As a user, I want to be redirected to my role-appropriate dashboard after login, so that I see relevant features immediately. | MUS |
| FR-003 | Session Management | As a user, I want my session to be managed securely with JWT tokens, so that I remain authenticated without repeated logins. | MUS |
| FR-004 | Password Reset | As a user, I want to reset my password via email, so that I can regain access if I forget my credentials. | Future |

### Module 2: Student Management

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-005 | Student Registration | As an admin, I want to register new students with all demographic details, so that student records are maintained in the system. | MUS |
| FR-006 | Auto-Generate Registration Number | As an admin, I want the system to auto-generate registration numbers (OBHS/YEAR/SERIAL), so that each student has a unique identifier. | MUS |
| FR-007 | Student Profile Management | As an admin, I want to view and edit student profiles, so that student information remains accurate and up-to-date. | MUS |
| FR-008 | Parent-Student Linking | As an admin, I want to link parents to their children, so that parents can access their children's results. | MUS |
| FR-009 | Student Search & Filtering | As a teacher/admin, I want to search students by name or registration number, so that I can quickly find specific students. | MUS |
| FR-010 | Bulk Student Import | As an admin, I want to import students from CSV/Excel, so that I can add multiple students at once. | Future |
| FR-011 | Class Promotion Workflow | As an admin, I want to promote students to the next class at the end of the academic year, so that class assignments are updated. | Future |

### Module 3: Academic Structure Management

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-012 | Academic Session Management | As an admin, I want to create and manage academic sessions (e.g., 2022/2023), so that results are organized by school year. | MUS |
| FR-013 | Term Management | As an admin, I want to create terms within sessions (First, Second, Third), so that results are categorized by term. | MUS |
| FR-014 | Subject Management | As an admin, I want to manage subjects with their categories (Core, Elective, Vocational, Special), so that result entry covers all required subjects. | MUS |
| FR-015 | Subject-Teacher Assignment | As an admin, I want to assign teachers to subjects and classes, so that teachers know which subjects they're responsible for. | MUS |
| FR-016 | Grading Scale Configuration | As an admin, I want to configure grading scales (A=80-100, B=70-79, etc.), so that grades are calculated consistently. | MUS |

### Module 4: Result Entry (CORE)

> **CRITICAL: Subject-Centric Entry Model**
> 
> The result entry system follows a **Subject-Centric** approach, not a Student-Centric approach:
> - Teachers select their **assigned subject** and **class**, then enter scores for **all students** in that subject
> - Teachers can ONLY enter scores for subjects they are assigned to teach (see FR-015)
> - Do NOT build interfaces where a teacher selects a student and enters all subjects - teachers typically teach 1-2 subjects only
> 
> See [`docs/design/Result_Management_Logic.md`](design/Result_Management_Logic.md) for detailed workflow.

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-017 | Score Entry Form (Subject-Centric) | As a teacher, I want to input CA1, CA2, CA3, and Exam scores for all students in my assigned subject and class, so that assessment data is captured efficiently. | MUS |
| FR-018 | Auto-Calculation of Totals & Grades | As a teacher, I want totals and grades to be auto-calculated as I enter scores, so that I don't need manual calculations. | MUS |
| FR-019 | Psychomotor Skills Assessment | As a teacher, I want to rate psychomotor skills (Handwriting, Creative Activities, Physical Activity, Music) on an A-E scale, so that these are included in the report. | MUS |
| FR-020 | Affective Domain Assessment | As a teacher, I want to rate affective traits (Punctuality, Attentiveness, etc.) on a 1-5 scale, so that character assessment is captured. | MUS |
| FR-021 | Teacher Comments | As a teacher, I want to add comments to student results, so that qualitative feedback accompanies the scores. | MUS |
| FR-022 | Draft/Submit Workflow (Subject-Based) | As a teacher, I want to save my subject scores as drafts before submitting, so that I can enter data progressively over multiple sessions. | MUS |
| FR-023 | Mid-Term Report Entry | As a teacher, I want to enter mid-term results (CA1 + CA2 only), so that mid-term reports can be generated separately. | Future |

### Module 5: Result Approval & Publishing

> **Subject-Based Approval Workflow**
> 
> Approval happens at the **Subject/Class** level, not per student:
> - Admin reviews all student scores for a submitted subject/class
> - Approval applies to the entire subject submission (all students)
> - When all subjects for a student are approved, their TermResult becomes COMPLETE
> - Publishing makes results visible to parents

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-024 | Admin Approval Queue (Subject-Based) | As an admin, I want to see a queue of submitted subject scores awaiting approval, grouped by class, so that I can review and approve them systematically. | MUS |
| FR-025 | Result Review Interface (Subject-Based) | As an admin, I want to review all student scores for a submitted subject before approval, so that I can ensure accuracy and completeness. | MUS |
| FR-026 | Approve/Reject Results | As an admin, I want to approve or reject subject submissions, so that only verified results are published to parents. | MUS |
| FR-027 | Position Calculation | As an admin, I want the system to calculate class positions automatically, so that rankings are accurate and consistent. | MUS |
| FR-028 | Publish Results | As an admin, I want to publish approved results, so that parents and students can view them. | MUS |
| FR-029 | Result Modification Post-Publish | As an admin, I want to unpublish and modify results if errors are discovered, so that corrections can be made with an audit trail. | Future |

### Module 6: Report Card Generation

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-030 | PDF Report Card Generation | As a user, I want to generate PDF report cards that match the existing Excel format, so that printed reports look familiar. | MUS |
| FR-031 | Report Card Preview | As a user, I want to preview the report card before downloading, so that I can verify the content. | MUS |
| FR-049 | Broadsheet / Master Sheet | As an admin, I want to view a master sheet showing all students in a class with all subject scores, so that I can determine class positions and analyze performance. | MUS |
| FR-032 | Batch Report Generation | As an admin, I want to generate report cards for all students in a class at once, so that I don't need to do them individually. | Future |
| FR-033 | Head Teacher Comments | As an admin, I want to add head teacher comments to results, so that the principal's feedback is included in reports. | MUS |

### Module 7: Parent & Student Portal

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-034 | Parent Dashboard | As a parent, I want to see a dashboard showing my children's results, so that I can monitor their academic progress. | MUS |
| FR-035 | Student Dashboard | As a student, I want to see my published results, so that I can track my own academic performance. | MUS |
| FR-036 | Term Comparison View | As a parent, I want to compare my child's performance across terms, so that I can see improvement or decline. | Future |
| FR-037 | Performance Charts | As a parent/student, I want to see visual charts of performance trends, so that I can understand progress at a glance. | Future |

### Module 8: Analytics & Reporting

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-038 | Admin Analytics Dashboard | As an admin, I want to see overall school performance metrics, so that I can make data-driven decisions. | Future |
| FR-039 | Class Performance Overview | As a teacher/admin, I want to see class-level performance statistics, so that I can identify struggling classes. | Future |
| FR-040 | Teacher Activity Monitor | As an admin, I want to track teacher result entry activity, so that I can ensure timely completion. | Future |
| FR-041 | Student Performance Trends | As a teacher, I want to see individual student performance trends, so that I can identify at-risk students. | Future |

### Module 9: Attendance & Discipline

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-042 | Attendance Tracking | As a teacher, I want to mark student attendance, so that attendance data is included in report cards. | Future |
| FR-043 | Discipline Records | As a teacher/admin, I want to record student discipline incidents, so that behavioral issues are tracked. | Future |

### Module 10: System Administration

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-044 | User Management | As an admin, I want to create, edit, and deactivate user accounts, so that system access is controlled. | MUS |
| FR-045 | Teacher Management | As an admin, I want to manage teacher profiles and assignments, so that teacher data is maintained. | MUS |
| FR-046 | Parent Management | As an admin, I want to manage parent accounts, so that parents can access the system. | MUS |
| FR-047 | System Configuration | As an admin, I want to configure system settings (school name, logo, motto), so that the system reflects the school identity. | MUS |
| FR-048 | Audit Logs | As an admin, I want to view audit logs of all data changes, so that accountability is maintained. | Future |

---

## Non-Functional Requirements

### Security
- Password hashing with bcrypt (12 salt rounds)
- JWT-based authentication with 24-hour token expiry
- Role-based access control (RBAC)
- Input validation on all forms using Zod
- HTTPS-only in production

### Performance
- Page load time < 3 seconds
- API response time < 500ms for standard queries
- Support for 100+ concurrent users

### Accessibility
- WCAG AA compliance
- Keyboard navigation support
- Screen reader compatible
- Mobile-first responsive design

### Data Integrity
- Soft deletes for audit trail
- Immutable published results (require admin to modify)
- Database constraints for score validation

---

## Implementation Phases

| Phase | Duration | Focus | Key Deliverables |
|-------|----------|-------|------------------|
| **Phase 1** | Weeks 1-2 | Foundation | Auth, User Management, Basic UI |
| **Phase 2** | Week 3 | Student Management | Student CRUD, Parent Linking |
| **Phase 3** | Weeks 4-5 | Result Entry | Score Entry, Auto-calc, Drafts |
| **Phase 4** | Week 6 | Approval Workflow | Review, Approve, Publish |
| **Phase 5** | Week 7 | Report Cards | PDF Generation, Preview |
| **Phase 6** | Week 8 | Portals | Parent/Student Dashboards |
| **Phase 7** | Week 9 | Analytics | Charts, Trends, Reports |
| **Phase 8** | Week 10 | Polish | Testing, Optimization, Documentation |

---

## Technical Architecture Summary

### Frontend
- **Framework:** Next.js 15 with App Router
- **Styling:** Tailwind CSS v4
- **State:** Zustand (lightweight, less boilerplate)
- **Forms:** React Hook Form + Zod validation
- **Charts:** Recharts

### Backend
- **API:** Next.js Route Handlers (app/api/)
- **ORM:** Prisma 5.x
- **Database:** PostgreSQL 15+
- **PDF:** Puppeteer (HTML → PDF)

### Database Schema (Core Entities)
- User, Student, Teacher, Parent
- AcademicSession, Term, Subject
- TermResult, SubjectScore
- GradingScale, GradeRange
- AuditLog, SystemConfig

---

## Success Criteria

1. Teachers can enter scores efficiently (target: < 2 minutes per student)
2. Report cards match the existing Excel format exactly
3. Parents can view published results without assistance
4. Admin can manage the complete result lifecycle
5. System handles 500+ students without performance degradation

---

*Document Version: 1.0*  
*Created: 2026-02-16*  
*Last Updated: 2026-02-16*