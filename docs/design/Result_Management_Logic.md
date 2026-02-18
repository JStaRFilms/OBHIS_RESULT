# Result Management Logic & Workflow

## 1. Introduction
This document clarifies the **Result Entry** and **Report Generation** logic for the OBHIS Result Management System. It is critical that the Builder Agent follows this workflow to align with the school's operational reality.

## 2. The Core Concept: "Subject-Centric" Entry
Unlike a physical Report Card where you see one student and all their subjects, the **Data Entry** process is **Subject-Centric**.

*   **Teacher's Mental Model**: "I am the Mathematics teacher for JSS 1 Gold. I need to enter scores for all 24 students in my class."
*   **The Interface**: `docs/mockups/result-entry.html`
*   **Workflow**:
    1.  Teacher logs in.
    2.  Selects **Class** (e.g., JSS 1 Gold) and **Subject** (e.g., Mathematics).
    3.  System loads a **Grid/Spreadsheet** view.
        *   **Rows**: Students (Name, Reg No).
        *   **Columns**: Assessment Scores (CA1, CA2, CA3, Exam).
    4.  Teacher inputs scores down the list.

> **CRITICAL**: Do NOT build a data entry screen where a teacher selects a Student and then enters scores for Math, English, Science, etc. Teachers typically only teach 1-2 subjects. They cannot enter scores for subjects they do not teach.

## 3. Scoring Schema (Configuration)
Based on User Requirements and Excel samples, the system must support multiple Continuous Assessment (CA) fields.

**Default Configuration (from Excel sample):**
*   **CA 1**: 20 Marks
*   **CA 2**: 20 Marks
*   **CA 3**: 20 Marks
*   **Exam**: 40 Marks
*   **Total**: 100 Marks

*Note: The mockups may show placeholder values (e.g., max 10), but the backend logic should handle the official 20/20/20/40 split or be dynamic based on `AcademicSetup`.*

## 4. Views & Transformations
Data is entered once (via the Subject-Centric view) but displayed in three distinct ways:

### A. The Input View (Teacher)
*   **File**: `docs/mockups/result-entry.html`
*   **Scope**: One Subject, All Students.
*   **Action**: Input CA1, CA2, CA3, Exam. System calculates Total.

### B. The Master Sheet / Broadsheet (Admin)
*   **File**: `docs/mockups/broadsheet.html`
*   **Scope**: One Class, All Students, **ALL Subjects**.
*   **Purpose**: A matrix view to determine Class Positions and Averages.
*   **Logic**:
    *   Columns: Subject Totals (Math, Eng, Bio, etc.).
    *   Aggregates: Average %, Position (1st, 2nd, 3rd).
    *   *This is a Read-Only aggregation of the Input View data.*

### C. The Report Card (Parent/Student)
*   **File**: `docs/mockups/report-card.html`
*   **Scope**: One Student, All Subjects.
*   **Purpose**: The final PDF/Printable output.
*   **Logic**:
    *   Fetches row data from every Subject entry for that specific student.
    *   Displays Psychomotor & Affective domain ratings (entered by Form Teacher).

## 5. Summary of Data Flow
1.  **Subject Teachers** fill `result-entry` (Math, English, etc.) -> **Database**.
2.  **Form Teacher** fills `psychomotor` & `affective` -> **Database**.
3.  **System** aggregates all scores -> Generates `broadsheet` (Calculates Positions).
4.  **Admin** approves results (`result-approval`).
5.  **Parents** view/print `report-card`.

---
**Guidance for Builder Agent:**
When implementing the `ScoreEntryService`, ensure it accepts bulk updates for a Class+Subject pair. Do not rely on single-student updates for the main academic results.
