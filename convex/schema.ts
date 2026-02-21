// OBHIS Result Management System - Convex Schema
// Migrated from Prisma/SQLite to Convex

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Enum validators for type-safe fields
const RoleValidator = v.union(
    v.literal("ADMIN"),
    v.literal("TEACHER"),
    v.literal("PARENT"),
    v.literal("STUDENT")
);

const GenderValidator = v.union(
    v.literal("MALE"),
    v.literal("FEMALE")
);

const HouseValidator = v.union(
    v.literal("YELLOW"),
    v.literal("BLUE"),
    v.literal("RED"),
    v.literal("GREEN"),
    v.literal("PURPLE")
);

const RelationshipValidator = v.union(
    v.literal("FATHER"),
    v.literal("MOTHER"),
    v.literal("GUARDIAN"),
    v.literal("OTHER")
);

const TermNameValidator = v.union(
    v.literal("FIRST"),
    v.literal("SECOND"),
    v.literal("THIRD")
);

const SubjectCategoryValidator = v.union(
    v.literal("CORE"),
    v.literal("ELECTIVE"),
    v.literal("VOCATIONAL"),
    v.literal("SPECIAL")
);

const ScoreStatusValidator = v.union(
    v.literal("DRAFT"),
    v.literal("SUBMITTED"),
    v.literal("APPROVED"),
    v.literal("REJECTED")
);

const TermResultStatusValidator = v.union(
    v.literal("INCOMPLETE"),
    v.literal("COMPLETE"),
    v.literal("PUBLISHED")
);

export default defineSchema({
    // Users table (managed by Convex Auth)
    users: defineTable({
        name: v.optional(v.string()),
        email: v.string(),
        role: RoleValidator,
        isActive: v.boolean(),
        // Password hash stored by Convex Auth
    })
        .index("by_email", ["email"])
        .index("by_role", ["role"]),

    // Students
    students: defineTable({
        regNo: v.string(),
        firstName: v.string(),
        lastName: v.string(),
        middleName: v.optional(v.string()),
        dateOfBirth: v.number(), // timestamp
        gender: GenderValidator,
        currentClass: v.string(),
        house: HouseValidator,
        address: v.optional(v.string()),
        bloodGroup: v.optional(v.string()),
        medicalConditions: v.optional(v.string()),
        isActive: v.boolean(),
        admissionSession: v.string(),
        userId: v.optional(v.id("users")),
    })
        .index("by_regNo", ["regNo"])
        .index("by_class", ["currentClass"])
        .index("by_user", ["userId"])
        .index("by_active", ["isActive"])
        .searchIndex("search_students", {
            searchField: "firstName",
            filterFields: ["lastName", "regNo", "isActive"],
        }),

    // Parents
    parents: defineTable({
        userId: v.id("users"),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
    })
        .index("by_user", ["userId"]),

    // Teachers
    teachers: defineTable({
        userId: v.id("users"),
        staffId: v.string(),
        department: v.optional(v.string()),
    })
        .index("by_user", ["userId"])
        .index("by_staffId", ["staffId"]),

    // Student-Parent linking
    studentParents: defineTable({
        studentId: v.id("students"),
        parentId: v.id("parents"),
        relationship: RelationshipValidator,
        isPrimary: v.boolean(),
    })
        .index("by_student", ["studentId"])
        .index("by_parent", ["parentId"]),

    // Academic Sessions
    academicSessions: defineTable({
        name: v.string(),
        startDate: v.number(),
        endDate: v.number(),
        isCurrent: v.boolean(),
    })
        .index("by_name", ["name"])
        .index("by_current", ["isCurrent"]),

    // Terms
    terms: defineTable({
        sessionId: v.id("academicSessions"),
        name: TermNameValidator,
        startDate: v.number(),
        endDate: v.number(),
        nextTermBegins: v.optional(v.number()),
        isCurrent: v.boolean(),
    })
        .index("by_session", ["sessionId"])
        .index("by_session_name", ["sessionId", "name"])
        .index("by_current", ["isCurrent"]),

    // Subjects
    subjects: defineTable({
        name: v.string(),
        code: v.string(),
        category: SubjectCategoryValidator,
        ca1MaxScore: v.number(),
        ca2MaxScore: v.number(),
        ca3MaxScore: v.number(),
        examMaxScore: v.number(),
        isActive: v.boolean(),
    })
        .index("by_name", ["name"])
        .index("by_code", ["code"])
        .index("by_active", ["isActive"]),

    // Subject Assignments
    subjectAssignments: defineTable({
        teacherId: v.id("teachers"),
        subjectId: v.id("subjects"),
        sessionId: v.id("academicSessions"),
        classes: v.array(v.string()),
    })
        .index("by_teacher", ["teacherId"])
        .index("by_subject", ["subjectId"])
        .index("by_session", ["sessionId"])
        .index("by_teacher_subject", ["teacherId", "subjectId"]),

    // Grading Scales
    gradingScales: defineTable({
        name: v.string(),
        applicableClasses: v.array(v.string()),
        isDefault: v.boolean(),
    })
        .index("by_default", ["isDefault"]),

    // Grade Ranges
    gradeRanges: defineTable({
        scaleId: v.id("gradingScales"),
        grade: v.string(),
        minScore: v.number(),
        maxScore: v.number(),
        remark: v.string(),
    }).index("by_scale", ["scaleId"]),

    // Subject Scores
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
        status: ScoreStatusValidator,
        enteredById: v.id("users"),
        submittedAt: v.optional(v.number()),
        approvedById: v.optional(v.id("users")),
        approvedAt: v.optional(v.number()),
        rejectedById: v.optional(v.id("users")),
        rejectedAt: v.optional(v.number()),
        rejectionReason: v.optional(v.string()),
    })
        .index("by_student", ["studentId"])
        .index("by_term", ["termId"])
        .index("by_subject", ["subjectId"])
        .index("by_status", ["status"])
        .index("by_student_term_subject", ["studentId", "termId", "subjectId"])
        .index("by_term_status", ["termId", "status"]),

    // Term Results
    termResults: defineTable({
        studentId: v.id("students"),
        termId: v.id("terms"),
        totalScore: v.number(),
        averageScore: v.number(),
        position: v.optional(v.number()),
        totalStudents: v.optional(v.number()),
        status: TermResultStatusValidator,
        psychomotor: v.optional(v.object({
            handwriting: v.string(),
            creativeActivities: v.string(),
            physicalActivity: v.string(),
            music: v.string(),
        })),
        affectiveDomain: v.optional(v.object({
            punctuality: v.number(),
            attentiveness: v.number(),
            honesty: v.number(),
            obedience: v.number(),
            cooperation: v.number(),
            selfControl: v.number(),
            neatness: v.number(),
            leadership: v.number(),
            responsibility: v.number(),
        })),
        teacherComment: v.optional(v.string()),
        headTeacherComment: v.optional(v.string()),
        daysPresent: v.optional(v.number()),
        daysAbsent: v.optional(v.number()),
        timesPresent: v.optional(v.number()),
        timesSchoolOpened: v.optional(v.number()),
    })
        .index("by_student", ["studentId"])
        .index("by_term", ["termId"])
        .index("by_student_term", ["studentId", "termId"])
        .index("by_status", ["status"]),

    // System Configuration
    systemConfig: defineTable({
        key: v.string(),
        value: v.string(),
    })
        .index("by_key", ["key"]),
});
