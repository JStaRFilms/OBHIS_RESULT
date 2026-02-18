# Visual Sitemap: Olive Blessed Crest Academy (OBHIS-RMS)

| Page | Route | Purpose | Key Components |
| :--- | :--- | :--- | :--- |
| **Public** | | | |
| Login | `/login` | Secure entry point | Email/Pass form, "Forgot Password", School Branding |
| **Admin** | | | |
| Admin Dashboard | `/admin` | Overview of system status | Stat Cards (Students, Staff), Activity Feed, Quick Actions |
| Student Management | `/admin/students` | Manage student records | DataGrid (Search/Filter), Actions (Edit/Delete) |
| Student Profile | `/admin/students/[id]` | detailed student view | Profile Header, Parent Link, Academic History |
| Student Registration | `/admin/students/new` | Register new student | Multi-step Form (Personal, Parent, Class) |
| Staff Management | `/admin/staff` | Manage teachers/admins | Staff List, Role Assignment, Class Allocation |
| Academic Setup | `/admin/academics` | Manage structure | Tabs for Sessions, Terms, Classes, Subjects |
| Result Approval | `/admin/results` | Review submitted scores | Approval Queue, Class Summary, Publish Button |
| **Teacher** | | | |
| Teacher Dashboard | `/teacher` | Teacher's workspace | My Classes, My Subjects, Pending Submissions |
| Score Entry | `/teacher/entry/[class]/[subject]` | **CORE:** Input scores | **Spreadsheet-like Grid**, Auto-calc totals, Save Draft |
| **Student/Parent** | | | |
| Portal Dashboard | `/portal` | Student performance hub | GPA Summary, Recent Results, Announcements |
| Result View | `/portal/results/[term]` | View specific report | Digital Report Card, "Download PDF" button |

## Navigation Structure

### Admin Sidebar
1. **Dashboard** (Home)
2. **Students** (Directory, Admissions)
3. **Academics** (Classes, Subjects, Sessions)
4. **Results** (Approvals, Reports)
5. **Users** (Staff, Parents)
6. **Settings** (School Config)

### Teacher Sidebar
1. **Dashboard**
2. **My Classes**
3. **My Subjects**
4. **Profile**

### Student/Parent Sidebar
1. **Dashboard**
2. **My Results**
3. **Profile**
