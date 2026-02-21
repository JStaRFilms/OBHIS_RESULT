// Score management functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get scores by student
export const getByStudent = query({
    args: { studentId: v.id("students") },
    handler: async (ctx, args) => {
        const scores = await ctx.db
            .query("subjectScores")
            .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
            .collect();

        return Promise.all(scores.map(async (score) => {
            const subject = await ctx.db.get(score.subjectId);
            const term = await ctx.db.get(score.termId);

            return {
                id: score._id,
                studentId: score.studentId,
                termId: score.termId,
                subjectId: score.subjectId,
                subject: subject ? { id: subject._id, name: subject.name, code: subject.code } : null,
                term: term ? { id: term._id, name: term.name } : null,
                ca1: score.ca1,
                ca2: score.ca2,
                ca3: score.ca3,
                exam: score.exam,
                total: score.total,
                grade: score.grade,
                status: score.status,
                enteredById: score.enteredById,
                submittedAt: score.submittedAt,
                approvedById: score.approvedById,
                approvedAt: score.approvedAt,
                rejectedById: score.rejectedById,
                rejectedAt: score.rejectedAt,
                rejectionReason: score.rejectionReason,
            };
        }));
    },
});

// Get scores by term
export const getByTerm = query({
    args: { termId: v.id("terms") },
    handler: async (ctx, args) => {
        const scores = await ctx.db
            .query("subjectScores")
            .withIndex("by_term", (q) => q.eq("termId", args.termId))
            .collect();

        return Promise.all(scores.map(async (score) => {
            const student = await ctx.db.get(score.studentId);
            const subject = await ctx.db.get(score.subjectId);

            return {
                id: score._id,
                studentId: score.studentId,
                student: student ? {
                    id: student._id,
                    regNo: student.regNo,
                    firstName: student.firstName,
                    lastName: student.lastName,
                    currentClass: student.currentClass,
                } : null,
                termId: score.termId,
                subjectId: score.subjectId,
                subject: subject ? { id: subject._id, name: subject.name, code: subject.code } : null,
                ca1: score.ca1,
                ca2: score.ca2,
                ca3: score.ca3,
                exam: score.exam,
                total: score.total,
                grade: score.grade,
                status: score.status,
            };
        }));
    },
});

// Get scores by term and status
export const getByTermAndStatus = query({
    args: {
        termId: v.id("terms"),
        status: v.union(v.literal("DRAFT"), v.literal("SUBMITTED"), v.literal("APPROVED"), v.literal("REJECTED")),
    },
    handler: async (ctx, args) => {
        const scores = await ctx.db
            .query("subjectScores")
            .withIndex("by_term_status", (q) =>
                q.eq("termId", args.termId).eq("status", args.status)
            )
            .collect();

        return Promise.all(scores.map(async (score) => {
            const student = await ctx.db.get(score.studentId);
            const subject = await ctx.db.get(score.subjectId);

            return {
                id: score._id,
                studentId: score.studentId,
                student: student ? {
                    id: student._id,
                    regNo: student.regNo,
                    firstName: student.firstName,
                    lastName: student.lastName,
                    currentClass: student.currentClass,
                } : null,
                termId: score.termId,
                subjectId: score.subjectId,
                subject: subject ? { id: subject._id, name: subject.name, code: subject.code } : null,
                ca1: score.ca1,
                ca2: score.ca2,
                ca3: score.ca3,
                exam: score.exam,
                total: score.total,
                grade: score.grade,
                status: score.status,
            };
        }));
    },
});

// Get score by student, term, and subject
export const getByStudentTermSubject = query({
    args: {
        studentId: v.id("students"),
        termId: v.id("terms"),
        subjectId: v.id("subjects"),
    },
    handler: async (ctx, args) => {
        const score = await ctx.db
            .query("subjectScores")
            .withIndex("by_student_term_subject", (q) =>
                q.eq("studentId", args.studentId)
                    .eq("termId", args.termId)
                    .eq("subjectId", args.subjectId)
            )
            .first();

        if (!score) return null;

        return {
            id: score._id,
            studentId: score.studentId,
            termId: score.termId,
            subjectId: score.subjectId,
            ca1: score.ca1,
            ca2: score.ca2,
            ca3: score.ca3,
            exam: score.exam,
            total: score.total,
            grade: score.grade,
            status: score.status,
            enteredById: score.enteredById,
            submittedAt: score.submittedAt,
            approvedById: score.approvedById,
            approvedAt: score.approvedAt,
            rejectedById: score.rejectedById,
            rejectedAt: score.rejectedAt,
            rejectionReason: score.rejectionReason,
        };
    },
});

// Create or update score
export const upsert = mutation({
    args: {
        studentId: v.id("students"),
        termId: v.id("terms"),
        subjectId: v.id("subjects"),
        ca1: v.number(),
        ca2: v.number(),
        ca3: v.number(),
        exam: v.number(),
        grade: v.string(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || (currentUser.role !== "ADMIN" && currentUser.role !== "TEACHER")) {
            throw new Error("Not authorized to enter scores");
        }

        const total = args.ca1 + args.ca2 + args.ca3 + args.exam;

        // Check if score already exists
        const existing = await ctx.db
            .query("subjectScores")
            .withIndex("by_student_term_subject", (q) =>
                q.eq("studentId", args.studentId)
                    .eq("termId", args.termId)
                    .eq("subjectId", args.subjectId)
            )
            .first();

        if (existing) {
            // Update existing score
            if (existing.status !== "DRAFT") {
                throw new Error("Cannot modify submitted scores");
            }

            await ctx.db.patch(existing._id, {
                ca1: args.ca1,
                ca2: args.ca2,
                ca3: args.ca3,
                exam: args.exam,
                total,
                grade: args.grade,
            });

            return existing._id;
        } else {
            // Create new score
            const scoreId = await ctx.db.insert("subjectScores", {
                studentId: args.studentId,
                termId: args.termId,
                subjectId: args.subjectId,
                ca1: args.ca1,
                ca2: args.ca2,
                ca3: args.ca3,
                exam: args.exam,
                total,
                grade: args.grade,
                status: "DRAFT",
                enteredById: userId,
            });

            return scoreId;
        }
    },
});

// Bulk create/update scores
export const bulkUpsert = mutation({
    args: {
        scores: v.array(v.object({
            studentId: v.id("students"),
            termId: v.id("terms"),
            subjectId: v.id("subjects"),
            ca1: v.number(),
            ca2: v.number(),
            ca3: v.number(),
            exam: v.number(),
            grade: v.string(),
        })),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || (currentUser.role !== "ADMIN" && currentUser.role !== "TEACHER")) {
            throw new Error("Not authorized to enter scores");
        }

        const results: string[] = [];

        for (const scoreData of args.scores) {
            const total = scoreData.ca1 + scoreData.ca2 + scoreData.ca3 + scoreData.exam;

            const existing = await ctx.db
                .query("subjectScores")
                .withIndex("by_student_term_subject", (q) =>
                    q.eq("studentId", scoreData.studentId)
                        .eq("termId", scoreData.termId)
                        .eq("subjectId", scoreData.subjectId)
                )
                .first();

            if (existing) {
                if (existing.status === "DRAFT") {
                    await ctx.db.patch(existing._id, {
                        ca1: scoreData.ca1,
                        ca2: scoreData.ca2,
                        ca3: scoreData.ca3,
                        exam: scoreData.exam,
                        total,
                        grade: scoreData.grade,
                    });
                    results.push(existing._id);
                }
            } else {
                const scoreId = await ctx.db.insert("subjectScores", {
                    studentId: scoreData.studentId,
                    termId: scoreData.termId,
                    subjectId: scoreData.subjectId,
                    ca1: scoreData.ca1,
                    ca2: scoreData.ca2,
                    ca3: scoreData.ca3,
                    exam: scoreData.exam,
                    total,
                    grade: scoreData.grade,
                    status: "DRAFT",
                    enteredById: userId,
                });
                results.push(scoreId);
            }
        }

        return results;
    },
});

// Submit scores for approval
export const submit = mutation({
    args: { id: v.id("subjectScores") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const score = await ctx.db.get(args.id);
        if (!score) throw new Error("Score not found");

        if (score.status !== "DRAFT") {
            throw new Error("Only draft scores can be submitted");
        }

        await ctx.db.patch(args.id, {
            status: "SUBMITTED",
            submittedAt: Date.now(),
        });

        return args.id;
    },
});

// Approve score
export const approve = mutation({
    args: { id: v.id("subjectScores") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can approve scores");
        }

        const score = await ctx.db.get(args.id);
        if (!score) throw new Error("Score not found");

        if (score.status !== "SUBMITTED") {
            throw new Error("Only submitted scores can be approved");
        }

        await ctx.db.patch(args.id, {
            status: "APPROVED",
            approvedById: userId,
            approvedAt: Date.now(),
        });

        return args.id;
    },
});

// Reject score
export const reject = mutation({
    args: {
        id: v.id("subjectScores"),
        reason: v.string(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can reject scores");
        }

        const score = await ctx.db.get(args.id);
        if (!score) throw new Error("Score not found");

        if (score.status !== "SUBMITTED") {
            throw new Error("Only submitted scores can be rejected");
        }

        await ctx.db.patch(args.id, {
            status: "REJECTED",
            rejectedById: userId,
            rejectedAt: Date.now(),
            rejectionReason: args.reason,
        });

        return args.id;
    },
});

// Delete score
export const remove = mutation({
    args: { id: v.id("subjectScores") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const score = await ctx.db.get(args.id);
        if (!score) throw new Error("Score not found");

        if (score.status !== "DRAFT") {
            throw new Error("Only draft scores can be deleted");
        }

        await ctx.db.delete(args.id);
        return args.id;
    },
});

// Get scores for class, term, and subject
export const getByClassTermSubject = query({
    args: {
        className: v.string(),
        termId: v.id("terms"),
        subjectId: v.id("subjects"),
    },
    handler: async (ctx, args) => {
        // Get all students in the class
        const students = await ctx.db
            .query("students")
            .withIndex("by_class", (q) => q.eq("currentClass", args.className))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        // Query scores per student using the by_student_term_subject index
        // This is the correct Convex pattern for "WHERE IN" style queries
        const scoresNested = await Promise.all(
            students.map(async (student) => {
                const score = await ctx.db
                    .query("subjectScores")
                    .withIndex("by_student_term_subject", (q) =>
                        q.eq("studentId", student._id)
                            .eq("termId", args.termId)
                            .eq("subjectId", args.subjectId)
                    )
                    .first();
                return score;
            })
        );

        // Filter out nulls (students without scores) and map to response format
        const scores = scoresNested
            .filter((score): score is NonNullable<typeof score> => score !== null)
            .map((score) => ({
                id: score._id,
                studentId: score.studentId,
                termId: score.termId,
                subjectId: score.subjectId,
                ca1: score.ca1,
                ca2: score.ca2,
                ca3: score.ca3,
                exam: score.exam,
                total: score.total,
                grade: score.grade,
                status: score.status,
            }));

        return scores;
    },
});

// Get complete report card data for a student
export const getReportCardData = query({
    args: {
        studentId: v.id("students"),
        termId: v.id("terms"),
    },
    handler: async (ctx, args) => {
        // Get student
        const student = await ctx.db.get(args.studentId);
        if (!student) throw new Error("Student not found");

        // Get term and session
        const term = await ctx.db.get(args.termId);
        if (!term) throw new Error("Term not found");

        const session = await ctx.db.get(term.sessionId);
        if (!session) throw new Error("Session not found");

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
                    ca1: score.ca1,
                    ca2: score.ca2,
                    ca3: score.ca3,
                    exam: score.exam,
                    total: score.total,
                    grade: score.grade,
                };
            })
        );

        // Get term result
        const termResult = await ctx.db
            .query("termResults")
            .withIndex("by_student_term", (q) =>
                q.eq("studentId", args.studentId).eq("termId", args.termId)
            )
            .first();

        // Get teacher who entered the scores
        let teacherName = "N/A";
        if (scores.length > 0 && scores[0].enteredById) {
            const teacher = await ctx.db.get(scores[0].enteredById);
            teacherName = teacher?.name || "N/A";
        }

        return {
            student: {
                id: student._id,
                name: `${student.firstName} ${student.lastName}`,
                regNo: student.regNo,
                class: student.currentClass,
                house: student.house,
            },
            term: {
                id: term._id,
                name: term.name,
                session: session.name,
                nextTermBegins: term.nextTermBegins,
            },
            scores: scoresWithSubjects,
            termResult: termResult ? {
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
                timesPresent: termResult.timesPresent,
                timesSchoolOpened: termResult.timesSchoolOpened,
            } : null,
            teacherName,
        };
    },
});

// Update head teacher comment
export const updateHeadTeacherComment = mutation({
    args: {
        studentId: v.id("students"),
        termId: v.id("terms"),
        comment: v.string(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can add head teacher comments");
        }

        // Find the term result
        const termResult = await ctx.db
            .query("termResults")
            .withIndex("by_student_term", (q) =>
                q.eq("studentId", args.studentId).eq("termId", args.termId)
            )
            .first();

        if (!termResult) {
            throw new Error("Term result not found");
        }

        // Update the comment
        await ctx.db.patch(termResult._id, {
            headTeacherComment: args.comment,
        });

        return { success: true };
    },
});

// Get all students with their results for a term and class
export const getStudentsWithResultsForClass = query({
    args: {
        className: v.string(),
        termId: v.id("terms"),
    },
    handler: async (ctx, args) => {
        // Get all students in the class
        const students = await ctx.db
            .query("students")
            .withIndex("by_class", (q) => q.eq("currentClass", args.className))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        // Get term results for each student
        const studentsWithResults = await Promise.all(
            students.map(async (student) => {
                const termResult = await ctx.db
                    .query("termResults")
                    .withIndex("by_student_term", (q) =>
                        q.eq("studentId", student._id).eq("termId", args.termId)
                    )
                    .first();

                return {
                    id: student._id,
                    regNo: student.regNo,
                    name: `${student.firstName} ${student.lastName}`,
                    class: student.currentClass,
                    hasResult: !!termResult,
                    status: termResult?.status || null,
                    averageScore: termResult?.averageScore || null,
                    position: termResult?.position || null,
                    hasHeadTeacherComment: !!termResult?.headTeacherComment,
                };
            })
        );

        return studentsWithResults;
    },
});
