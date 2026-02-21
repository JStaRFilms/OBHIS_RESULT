// Parent management functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all parents
export const getAll = query({
    args: {},
    handler: async (ctx) => {
        const parents = await ctx.db.query("parents").collect();

        return Promise.all(parents.map(async (parent) => {
            const user = parent.userId ? await ctx.db.get(parent.userId) : null;

            return {
                id: parent._id,
                userId: parent.userId,
                phone: parent.phone,
                address: parent.address,
                name: user?.name,
                email: user?.email,
            };
        }));
    },
});

// Get parent by ID
export const getById = query({
    args: { id: v.id("parents") },
    handler: async (ctx, args) => {
        const parent = await ctx.db.get(args.id);
        if (!parent) return null;

        const user = parent.userId ? await ctx.db.get(parent.userId) : null;

        return {
            id: parent._id,
            userId: parent.userId,
            phone: parent.phone,
            address: parent.address,
            name: user?.name,
            email: user?.email,
        };
    },
});

// Get parent by user ID
export const getByUserId = query({
    args: { userId: v.id("users") },
    handler: async (ctx, args) => {
        const parent = await ctx.db
            .query("parents")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .first();

        if (!parent) return null;

        const user = await ctx.db.get(args.userId);

        return {
            id: parent._id,
            userId: parent.userId,
            phone: parent.phone,
            address: parent.address,
            name: user?.name,
            email: user?.email,
        };
    },
});

// Create parent
export const create = mutation({
    args: {
        userId: v.id("users"),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can create parents");
        }

        // Check if user is already a parent
        const existingParent = await ctx.db
            .query("parents")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .first();

        if (existingParent) {
            throw new Error("User is already a parent");
        }

        const parentId = await ctx.db.insert("parents", {
            userId: args.userId,
            phone: args.phone,
            address: args.address,
        });

        return parentId;
    },
});

// Update parent
export const update = mutation({
    args: {
        id: v.id("parents"),
        phone: v.optional(v.string()),
        address: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can update parents");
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

// Delete parent
export const remove = mutation({
    args: { id: v.id("parents") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can delete parents");
        }

        await ctx.db.delete(args.id);
        return args.id;
    },
});

// Link parent to student
export const linkToStudent = mutation({
    args: {
        parentId: v.id("parents"),
        studentId: v.id("students"),
        relationship: v.union(v.literal("FATHER"), v.literal("MOTHER"), v.literal("GUARDIAN"), v.literal("OTHER")),
        isPrimary: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can link parents to students");
        }

        // Check if link already exists
        const existingLinks = await ctx.db
            .query("studentParents")
            .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
            .collect();

        const existingLink = existingLinks.find(l => l.parentId === args.parentId);

        if (existingLink) {
            throw new Error("Parent is already linked to this student");
        }

        // If this is primary, unset other primary links for this student
        if (args.isPrimary) {
            for (const link of existingLinks) {
                if (link.isPrimary) {
                    await ctx.db.patch(link._id, { isPrimary: false });
                }
            }
        }

        const linkId = await ctx.db.insert("studentParents", {
            studentId: args.studentId,
            parentId: args.parentId,
            relationship: args.relationship,
            isPrimary: args.isPrimary ?? false,
        });

        return linkId;
    },
});

// Unlink parent from student
export const unlinkFromStudent = mutation({
    args: {
        parentId: v.id("parents"),
        studentId: v.id("students"),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can unlink parents from students");
        }

        const links = await ctx.db
            .query("studentParents")
            .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
            .collect();

        const link = links.find(l => l.parentId === args.parentId);

        if (!link) {
            throw new Error("Parent is not linked to this student");
        }

        await ctx.db.delete(link._id);
        return link._id;
    },
});

// Get parent's children
export const getChildren = query({
    args: { parentId: v.id("parents") },
    handler: async (ctx, args) => {
        const links = await ctx.db
            .query("studentParents")
            .withIndex("by_parent", (q) => q.eq("parentId", args.parentId))
            .collect();

        return Promise.all(links.map(async (link) => {
            const student = await ctx.db.get(link.studentId);

            return {
                id: student?._id,
                regNo: student?.regNo,
                firstName: student?.firstName,
                lastName: student?.lastName,
                middleName: student?.middleName,
                currentClass: student?.currentClass,
                relationship: link.relationship,
                isPrimary: link.isPrimary,
            };
        }));
    },
});

// Get current parent (for logged-in user)
export const getCurrentParent = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const parent = await ctx.db
            .query("parents")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .first();

        if (!parent) return null;

        const user = await ctx.db.get(userId);

        return {
            id: parent._id,
            userId: parent.userId,
            phone: parent.phone,
            address: parent.address,
            name: user?.name,
            email: user?.email,
        };
    },
});
