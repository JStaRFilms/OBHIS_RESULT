// Subject management functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all subjects
export const getAll = query({
    args: { isActive: v.optional(v.boolean()) },
    handler: async (ctx, args) => {
        let subjects;

        if (args.isActive !== undefined) {
            subjects = await ctx.db
                .query("subjects")
                .withIndex("by_active", (q) => q.eq("isActive", args.isActive!))
                .collect();
        } else {
            subjects = await ctx.db.query("subjects").collect();
        }

        return subjects.map(subject => ({
            id: subject._id,
            name: subject.name,
            code: subject.code,
            category: subject.category,
            ca1MaxScore: subject.ca1MaxScore,
            ca2MaxScore: subject.ca2MaxScore,
            ca3MaxScore: subject.ca3MaxScore,
            examMaxScore: subject.examMaxScore,
            isActive: subject.isActive,
        }));
    },
});

// Get subject by ID
export const getById = query({
    args: { id: v.id("subjects") },
    handler: async (ctx, args) => {
        const subject = await ctx.db.get(args.id);
        if (!subject) return null;

        return {
            id: subject._id,
            name: subject.name,
            code: subject.code,
            category: subject.category,
            ca1MaxScore: subject.ca1MaxScore,
            ca2MaxScore: subject.ca2MaxScore,
            ca3MaxScore: subject.ca3MaxScore,
            examMaxScore: subject.examMaxScore,
            isActive: subject.isActive,
        };
    },
});

// Get subject by code
export const getByCode = query({
    args: { code: v.string() },
    handler: async (ctx, args) => {
        const subject = await ctx.db
            .query("subjects")
            .withIndex("by_code", (q) => q.eq("code", args.code))
            .first();

        if (!subject) return null;

        return {
            id: subject._id,
            name: subject.name,
            code: subject.code,
            category: subject.category,
            ca1MaxScore: subject.ca1MaxScore,
            ca2MaxScore: subject.ca2MaxScore,
            ca3MaxScore: subject.ca3MaxScore,
            examMaxScore: subject.examMaxScore,
            isActive: subject.isActive,
        };
    },
});

// Create subject
export const create = mutation({
    args: {
        name: v.string(),
        code: v.string(),
        category: v.union(v.literal("CORE"), v.literal("ELECTIVE"), v.literal("VOCATIONAL"), v.literal("SPECIAL")),
        ca1MaxScore: v.optional(v.number()),
        ca2MaxScore: v.optional(v.number()),
        ca3MaxScore: v.optional(v.number()),
        examMaxScore: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can create subjects");
        }

        // Check if subject name or code already exists
        const existingName = await ctx.db
            .query("subjects")
            .withIndex("by_name", (q) => q.eq("name", args.name))
            .first();

        if (existingName) {
            throw new Error("Subject name already exists");
        }

        const existingCode = await ctx.db
            .query("subjects")
            .withIndex("by_code", (q) => q.eq("code", args.code))
            .first();

        if (existingCode) {
            throw new Error("Subject code already exists");
        }

        const subjectId = await ctx.db.insert("subjects", {
            name: args.name,
            code: args.code,
            category: args.category,
            ca1MaxScore: args.ca1MaxScore ?? 20,
            ca2MaxScore: args.ca2MaxScore ?? 20,
            ca3MaxScore: args.ca3MaxScore ?? 20,
            examMaxScore: args.examMaxScore ?? 40,
            isActive: true,
        });

        return subjectId;
    },
});

// Update subject
export const update = mutation({
    args: {
        id: v.id("subjects"),
        name: v.optional(v.string()),
        code: v.optional(v.string()),
        category: v.optional(v.string()),
        ca1MaxScore: v.optional(v.number()),
        ca2MaxScore: v.optional(v.number()),
        ca3MaxScore: v.optional(v.number()),
        examMaxScore: v.optional(v.number()),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can update subjects");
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

// Delete subject (soft delete)
export const remove = mutation({
    args: { id: v.id("subjects") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can delete subjects");
        }

        await ctx.db.patch(args.id, { isActive: false });
        return args.id;
    },
});

// Get subjects by category
export const getByCategory = query({
    args: { category: v.string() },
    handler: async (ctx, args) => {
        const subjects = await ctx.db
            .query("subjects")
            .filter((q) =>
                q.and(
                    q.eq(q.field("category"), args.category),
                    q.eq(q.field("isActive"), true)
                )
            )
            .collect();

        return subjects.map(subject => ({
            id: subject._id,
            name: subject.name,
            code: subject.code,
            category: subject.category,
            ca1MaxScore: subject.ca1MaxScore,
            ca2MaxScore: subject.ca2MaxScore,
            ca3MaxScore: subject.ca3MaxScore,
            examMaxScore: subject.examMaxScore,
        }));
    },
});

// Get active subjects
export const getActive = query({
    args: {},
    handler: async (ctx) => {
        const subjects = await ctx.db
            .query("subjects")
            .withIndex("by_active", (q) => q.eq("isActive", true))
            .collect();

        return subjects.map(subject => ({
            id: subject._id,
            name: subject.name,
            code: subject.code,
            category: subject.category,
            ca1MaxScore: subject.ca1MaxScore,
            ca2MaxScore: subject.ca2MaxScore,
            ca3MaxScore: subject.ca3MaxScore,
            examMaxScore: subject.examMaxScore,
        }));
    },
});
