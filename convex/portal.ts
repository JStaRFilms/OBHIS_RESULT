// Portal queries for OBHIS Result Management System
// Provides secure, read-only access for parents and students

import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// ============================================================================
// PARENT PORTAL QUERIES
// ============================================================================

/**
 * Get all children linked to the currently logged-in parent
 * Access control: Only returns children linked to the authenticated parent
 */
export const getMyChildren = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return [];

        // Get the parent record for this user
        const parent = await ctx.db
            .query("parents")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();

        if (!parent) return [];

        // Get all student-parent links for this parent
        const links = await ctx.db
            .query("studentParents")
            .withIndex("by_parent", (q) => q.eq("parentId", parent._id))
            .collect();

        // Get student details for each link
        const children = await Promise.all(
            links.map(async (link) => {
                const student = await ctx.db.get(link.studentId);
                if (!student) return null;

                return {
                    id: student._id,
                    regNo: student.regNo,
                    firstName: student.firstName,
                    lastName: student.lastName,
                    middleName: student.middleName,
                    currentClass: student.currentClass,
                    house: student.house,
                    gender: student.gender,
                    relationship: link.relationship,
                    isPrimary: link.isPrimary,
                };
            })
        );

        return children.filter((c): c is NonNullable<typeof c> => c !== null);
    },
});

/**
 * Get published results for a specific child (parent access)
 * Access control: Verifies parent is linked to the student
 */
export const getChildPublishedResults = query({
    args: {
        studentId: v.id("students"),
        termId: v.id("terms"),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        // Verify parent has access to this student
        const parent = await ctx.db
            .query("parents")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();

        if (!parent) throw new Error("Parent not found");

        const link = await ctx.db
            .query("studentParents")
            .withIndex("by_parent", (q) => q.eq("parentId", parent._id))
            .filter((q) => q.eq(q.field("studentId"), args.studentId))
            .first();

        if (!link) throw new Error("Access denied: Not linked to this student");

        // Get the term result and verify it's published
        const termResult = await ctx.db
            .query("termResults")
            .withIndex("by_student_term", (q) =>
                q.eq("studentId", args.studentId).eq("termId", args.termId)
            )
            .first();

        if (!termResult || termResult.status !== "PUBLISHED") {
            return null; // No published results yet
        }

        // Get all approved scores for this student and term
        const scores = await ctx.db
            .query("subjectScores")
            .withIndex("by_student_term_subject", (q) =>
                q.eq("studentId", args.studentId).eq("termId", args.termId)
            )
            .filter((q) => q.eq(q.field("status"), "APPROVED"))
            .collect();

        // Get subject details for each score
        const scoresWithSubjects = await Promise.all(
            scores.map(async (score) => {
                const subject = await ctx.db.get(score.subjectId);
                return {
                    subjectId: score.subjectId,
                    subjectName: subject?.name || "Unknown",
                    subjectCode: subject?.code || "",
                    category: subject?.category || "",
                    ca1: score.ca1,
                    ca2: score.ca2,
                    ca3: score.ca3,
                    exam: score.exam,
                    total: score.total,
                    grade: score.grade,
                };
            })
        );

        // Get student details
        const student = await ctx.db.get(args.studentId);
        const term = await ctx.db.get(args.termId);
        const session = term ? await ctx.db.get(term.sessionId) : null;

        return {
            student: student ? {
                id: student._id,
                name: `${student.firstName} ${student.lastName}`,
                regNo: student.regNo,
                class: student.currentClass,
                house: student.house,
            } : null,
            term: term ? {
                id: term._id,
                name: term.name,
                session: session?.name || "",
                nextTermBegins: term.nextTermBegins,
            } : null,
            scores: scoresWithSubjects,
            termResult: {
                totalScore: termResult.totalScore,
                averageScore: termResult.averageScore,
                position: termResult.position,
                totalStudents: termResult.totalStudents,
                psychomotor: termResult.psychomotor,
                affectiveDomain: termResult.affectiveDomain,
                teacherComment: termResult.teacherComment,
                headTeacherComment: termResult.headTeacherComment,
                daysPresent: termResult.daysPresent,
                daysAbsent: termResult.daysAbsent,
            },
        };
    },
});

/**
 * Get all published term results for a child (history)
 * Access control: Verifies parent is linked to the student
 */
export const getChildResultHistory = query({
    args: {
        studentId: v.id("students"),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return [];

        // Verify parent has access to this student
        const parent = await ctx.db
            .query("parents")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();

        if (!parent) return [];

        const link = await ctx.db
            .query("studentParents")
            .withIndex("by_parent", (q) => q.eq("parentId", parent._id))
            .filter((q) => q.eq(q.field("studentId"), args.studentId))
            .first();

        if (!link) return [];

        // Get all published term results for this student
        const termResults = await ctx.db
            .query("termResults")
            .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
            .filter((q) => q.eq(q.field("status"), "PUBLISHED"))
            .collect();

        // Get term and session details for each result
        const results = await Promise.all(
            termResults.map(async (result) => {
                const term = await ctx.db.get(result.termId);
                const session = term ? await ctx.db.get(term.sessionId) : null;

                return {
                    termResultId: result._id,
                    termId: result.termId,
                    termName: term?.name || "",
                    sessionName: session?.name || "",
                    averageScore: result.averageScore,
                    position: result.position,
                    totalStudents: result.totalStudents,
                };
            })
        );

        return results;
    },
});

// ============================================================================
// STUDENT PORTAL QUERIES
// ============================================================================

/**
 * Get the student record for the currently logged-in student
 * Access control: Only returns the student linked to the authenticated user
 */
export const getMyStudentRecord = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        // Get the student record for this user
        const student = await ctx.db
            .query("students")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();

        if (!student) return null;

        return {
            id: student._id,
            regNo: student.regNo,
            firstName: student.firstName,
            lastName: student.lastName,
            middleName: student.middleName,
            currentClass: student.currentClass,
            house: student.house,
            gender: student.gender,
            dateOfBirth: student.dateOfBirth,
            admissionSession: student.admissionSession,
        };
    },
});

/**
 * Get published results for the currently logged-in student
 * Access control: Only returns results for the authenticated student
 */
export const getMyPublishedResults = query({
    args: {
        termId: v.id("terms"),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        // Get the student record for this user
        const student = await ctx.db
            .query("students")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();

        if (!student) throw new Error("Student record not found");

        // Get the term result and verify it's published
        const termResult = await ctx.db
            .query("termResults")
            .withIndex("by_student_term", (q) =>
                q.eq("studentId", student._id).eq("termId", args.termId)
            )
            .first();

        if (!termResult || termResult.status !== "PUBLISHED") {
            return null; // No published results yet
        }

        // Get all approved scores for this student and term
        const scores = await ctx.db
            .query("subjectScores")
            .withIndex("by_student_term_subject", (q) =>
                q.eq("studentId", student._id).eq("termId", args.termId)
            )
            .filter((q) => q.eq(q.field("status"), "APPROVED"))
            .collect();

        // Get subject details for each score
        const scoresWithSubjects = await Promise.all(
            scores.map(async (score) => {
                const subject = await ctx.db.get(score.subjectId);
                return {
                    subjectId: score.subjectId,
                    subjectName: subject?.name || "Unknown",
                    subjectCode: subject?.code || "",
                    category: subject?.category || "",
                    ca1: score.ca1,
                    ca2: score.ca2,
                    ca3: score.ca3,
                    exam: score.exam,
                    total: score.total,
                    grade: score.grade,
                };
            })
        );

        // Get term details
        const term = await ctx.db.get(args.termId);
        const session = term ? await ctx.db.get(term.sessionId) : null;

        return {
            student: {
                id: student._id,
                name: `${student.firstName} ${student.lastName}`,
                regNo: student.regNo,
                class: student.currentClass,
                house: student.house,
            },
            term: term ? {
                id: term._id,
                name: term.name,
                session: session?.name || "",
                nextTermBegins: term.nextTermBegins,
            } : null,
            scores: scoresWithSubjects,
            termResult: {
                totalScore: termResult.totalScore,
                averageScore: termResult.averageScore,
                position: termResult.position,
                totalStudents: termResult.totalStudents,
                psychomotor: termResult.psychomotor,
                affectiveDomain: termResult.affectiveDomain,
                teacherComment: termResult.teacherComment,
                headTeacherComment: termResult.headTeacherComment,
                daysPresent: termResult.daysPresent,
                daysAbsent: termResult.daysAbsent,
            },
        };
    },
});

/**
 * Get all published term results for the logged-in student (history)
 * Access control: Only returns results for the authenticated student
 */
export const getMyResultHistory = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return [];

        // Get the student record for this user
        const student = await ctx.db
            .query("students")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();

        if (!student) return [];

        // Get all published term results for this student
        const termResults = await ctx.db
            .query("termResults")
            .withIndex("by_student", (q) => q.eq("studentId", student._id))
            .filter((q) => q.eq(q.field("status"), "PUBLISHED"))
            .collect();

        // Get term and session details for each result
        const results = await Promise.all(
            termResults.map(async (result) => {
                const term = await ctx.db.get(result.termId);
                const session = term ? await ctx.db.get(term.sessionId) : null;

                return {
                    termResultId: result._id,
                    termId: result.termId,
                    termName: term?.name || "",
                    sessionName: session?.name || "",
                    averageScore: result.averageScore,
                    position: result.position,
                    totalStudents: result.totalStudents,
                };
            })
        );

        return results;
    },
});

// ============================================================================
// SHARED QUERIES
// ============================================================================

/**
 * Get all terms with session info (for dropdown selectors)
 */
export const getAllTermsWithSession = query({
    args: {},
    handler: async (ctx) => {
        const terms = await ctx.db.query("terms").collect();

        const termsWithSession = await Promise.all(
            terms.map(async (term) => {
                const session = await ctx.db.get(term.sessionId);
                return {
                    id: term._id,
                    name: term.name,
                    sessionId: term.sessionId,
                    sessionName: session?.name || "",
                    isCurrent: term.isCurrent,
                    startDate: term.startDate,
                    endDate: term.endDate,
                    nextTermBegins: term.nextTermBegins,
                };
            })
        );

        // Sort by session name (descending) and term order
        const termOrder = { "FIRST": 1, "SECOND": 2, "THIRD": 3 };
        return termsWithSession.sort((a, b) => {
            const sessionCompare = b.sessionName.localeCompare(a.sessionName);
            if (sessionCompare !== 0) return sessionCompare;
            return (termOrder[a.name as keyof typeof termOrder] || 0) -
                (termOrder[b.name as keyof typeof termOrder] || 0);
        });
    },
});

/**
 * Get current term with session info
 */
export const getCurrentTermWithSession = query({
    args: {},
    handler: async (ctx) => {
        const term = await ctx.db
            .query("terms")
            .withIndex("by_current", (q) => q.eq("isCurrent", true))
            .first();

        if (!term) return null;

        const session = await ctx.db.get(term.sessionId);

        return {
            id: term._id,
            name: term.name,
            sessionId: term.sessionId,
            sessionName: session?.name || "",
            isCurrent: term.isCurrent,
            nextTermBegins: term.nextTermBegins,
        };
    },
});
