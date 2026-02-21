// Teacher management functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all teachers
export const getAll = query({
    args: {},
    handler: async (ctx) => {
        const teachers = await ctx.db.query("teachers").collect();

        return Promise.all(teachers.map(async (teacher) => {
            const user = teacher.userId ? await ctx.db.get(teacher.userId) : null;

            return {
                id: teacher._id,
                userId: teacher.userId,
                staffId: teacher.staffId,
                department: teacher.department,
                name: user?.name,
                email: user?.email,
            };
        }));
    },
});

// Get teacher by ID
export const getById = query({
    args: { id: v.id("teachers") },
    handler: async (ctx, args) => {
        const teacher = await ctx.db.get(args.id);
        if (!teacher) return null;

        const user = teacher.userId ? await ctx.db.get(teacher.userId) : null;

        return {
            id: teacher._id,
            userId: teacher.userId,
            staffId: teacher.staffId,
            department: teacher.department,
            name: user?.name,
            email: user?.email,
        };
    },
});

// Get teacher by user ID
export const getByUserId = query({
    args: { userId: v.id("users") },
    handler: async (ctx, args) => {
        const teacher = await ctx.db
            .query("teachers")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .first();

        if (!teacher) return null;

        const user = await ctx.db.get(args.userId);

        return {
            id: teacher._id,
            userId: teacher.userId,
            staffId: teacher.staffId,
            department: teacher.department,
            name: user?.name,
            email: user?.email,
        };
    },
});

// Create teacher
export const create = mutation({
    args: {
        userId: v.id("users"),
        staffId: v.string(),
        department: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can create teachers");
        }

        // Check if staff ID already exists
        const existingStaffId = await ctx.db
            .query("teachers")
            .withIndex("by_staffId", (q) => q.eq("staffId", args.staffId))
            .first();

        if (existingStaffId) {
            throw new Error("Staff ID already exists");
        }

        // Check if user is already a teacher
        const existingTeacher = await ctx.db
            .query("teachers")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .first();

        if (existingTeacher) {
            throw new Error("User is already a teacher");
        }

        const teacherId = await ctx.db.insert("teachers", {
            userId: args.userId,
            staffId: args.staffId,
            department: args.department,
        });

        return teacherId;
    },
});

// Update teacher
export const update = mutation({
    args: {
        id: v.id("teachers"),
        staffId: v.optional(v.string()),
        department: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can update teachers");
        }

        const { id, ...updates } = args;
        const cleanUpdates: Record<string, unknown> = {};

        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) {
                cleanUpdates[key] = value;
            }
        }

        await ctx.db.patch(id, cleanUpdates);
        return id;
    },
});

// Delete teacher
export const remove = mutation({
    args: { id: v.id("teachers") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can delete teachers");
        }

        await ctx.db.delete(args.id);
        return args.id;
    },
});

// Get teacher assignments
export const getAssignments = query({
    args: { teacherId: v.id("teachers") },
    handler: async (ctx, args) => {
        const assignments = await ctx.db
            .query("subjectAssignments")
            .withIndex("by_teacher", (q) => q.eq("teacherId", args.teacherId))
            .collect();

        return Promise.all(assignments.map(async (assignment) => {
            const subject = await ctx.db.get(assignment.subjectId);
            const session = await ctx.db.get(assignment.sessionId);

            return {
                id: assignment._id,
                teacherId: assignment.teacherId,
                subjectId: assignment.subjectId,
                subject: subject ? {
                    id: subject._id,
                    name: subject.name,
                    code: subject.code,
                } : null,
                sessionId: assignment.sessionId,
                session: session ? {
                    id: session._id,
                    name: session.name,
                } : null,
                classes: assignment.classes,
            };
        }));
    },
});

// Get current teacher (for logged-in user)
export const getCurrentTeacher = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const teacher = await ctx.db
            .query("teachers")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();

        if (!teacher) return null;

        const user = await ctx.db.get(userId);

        return {
            id: teacher._id,
            userId: teacher.userId,
            staffId: teacher.staffId,
            department: teacher.department,
            name: user?.name,
            email: user?.email,
        };
    },
});
