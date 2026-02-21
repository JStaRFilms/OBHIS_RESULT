// Grading Scale management functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all grading scales
export const getAll = query({
    args: {},
    handler: async (ctx) => {
        const scales = await ctx.db.query("gradingScales").collect();

        return Promise.all(scales.map(async (scale) => {
            const ranges = await ctx.db
                .query("gradeRanges")
                .withIndex("by_scale", (q) => q.eq("scaleId", scale._id))
                .collect();

            return {
                id: scale._id,
                name: scale.name,
                applicableClasses: scale.applicableClasses,
                isDefault: scale.isDefault,
                ranges: ranges.map(r => ({
                    id: r._id,
                    grade: r.grade,
                    minScore: r.minScore,
                    maxScore: r.maxScore,
                    remark: r.remark,
                })),
            };
        }));
    },
});

// Get grading scale by ID
export const getById = query({
    args: { id: v.id("gradingScales") },
    handler: async (ctx, args) => {
        const scale = await ctx.db.get(args.id);
        if (!scale) return null;

        const ranges = await ctx.db
            .query("gradeRanges")
            .withIndex("by_scale", (q) => q.eq("scaleId", args.id))
            .collect();

        return {
            id: scale._id,
            name: scale.name,
            applicableClasses: scale.applicableClasses,
            isDefault: scale.isDefault,
            ranges: ranges.map(r => ({
                id: r._id,
                grade: r.grade,
                minScore: r.minScore,
                maxScore: r.maxScore,
                remark: r.remark,
            })),
        };
    },
});

// Get default grading scale
export const getDefault = query({
    args: {},
    handler: async (ctx) => {
        const scale = await ctx.db
            .query("gradingScales")
            .withIndex("by_default", (q) => q.eq("isDefault", true))
            .first();

        if (!scale) return null;

        const ranges = await ctx.db
            .query("gradeRanges")
            .withIndex("by_scale", (q) => q.eq("scaleId", scale._id))
            .collect();

        return {
            id: scale._id,
            name: scale.name,
            applicableClasses: scale.applicableClasses,
            isDefault: scale.isDefault,
            ranges: ranges.map(r => ({
                id: r._id,
                grade: r.grade,
                minScore: r.minScore,
                maxScore: r.maxScore,
                remark: r.remark,
            })),
        };
    },
});

// Create grading scale
export const create = mutation({
    args: {
        name: v.string(),
        applicableClasses: v.array(v.string()),
        isDefault: v.optional(v.boolean()),
        ranges: v.array(v.object({
            grade: v.string(),
            minScore: v.number(),
            maxScore: v.number(),
            remark: v.string(),
        })),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can create grading scales");
        }

        // If this is set as default, unset other defaults
        if (args.isDefault) {
            const defaultScales = await ctx.db
                .query("gradingScales")
                .withIndex("by_default", (q) => q.eq("isDefault", true))
                .collect();

            for (const scale of defaultScales) {
                await ctx.db.patch(scale._id, { isDefault: false });
            }
        }

        const scaleId = await ctx.db.insert("gradingScales", {
            name: args.name,
            applicableClasses: args.applicableClasses,
            isDefault: args.isDefault ?? false,
        });

        // Create grade ranges
        for (const range of args.ranges) {
            await ctx.db.insert("gradeRanges", {
                scaleId,
                grade: range.grade,
                minScore: range.minScore,
                maxScore: range.maxScore,
                remark: range.remark,
            });
        }

        return scaleId;
    },
});

// Update grading scale
export const update = mutation({
    args: {
        id: v.id("gradingScales"),
        name: v.optional(v.string()),
        applicableClasses: v.optional(v.array(v.string())),
        isDefault: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can update grading scales");
        }

        const { id, ...updates } = args;
        const cleanUpdates: Record<string, unknown> = {};

        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) {
                cleanUpdates[key] = value;
            }
        }

        // If setting as default, unset other defaults
        if (args.isDefault) {
            const defaultScales = await ctx.db
                .query("gradingScales")
                .withIndex("by_default", (q) => q.eq("isDefault", true))
                .collect();

            for (const scale of defaultScales) {
                if (scale._id !== id) {
                    await ctx.db.patch(scale._id, { isDefault: false });
                }
            }
        }

        await ctx.db.patch(id, cleanUpdates);
        return id;
    },
});

// Delete grading scale
export const remove = mutation({
    args: { id: v.id("gradingScales") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can delete grading scales");
        }

        // Delete all grade ranges first
        const ranges = await ctx.db
            .query("gradeRanges")
            .withIndex("by_scale", (q) => q.eq("scaleId", args.id))
            .collect();

        for (const range of ranges) {
            await ctx.db.delete(range._id);
        }

        await ctx.db.delete(args.id);
        return args.id;
    },
});

// Update grade range
export const updateRange = mutation({
    args: {
        id: v.id("gradeRanges"),
        grade: v.optional(v.string()),
        minScore: v.optional(v.number()),
        maxScore: v.optional(v.number()),
        remark: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can update grade ranges");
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

// Calculate grade from score
export const calculateGrade = query({
    args: {
        score: v.number(),
        scaleId: v.optional(v.id("gradingScales")),
    },
    handler: async (ctx, args) => {
        let scale;

        if (args.scaleId) {
            scale = await ctx.db.get(args.scaleId);
        } else {
            scale = await ctx.db
                .query("gradingScales")
                .withIndex("by_default", (q) => q.eq("isDefault", true))
                .first();
        }

        if (!scale) return null;

        const ranges = await ctx.db
            .query("gradeRanges")
            .withIndex("by_scale", (q) => q.eq("scaleId", scale._id))
            .collect();

        const matchingRange = ranges.find(
            r => args.score >= r.minScore && args.score <= r.maxScore
        );

        if (!matchingRange) return null;

        return {
            grade: matchingRange.grade,
            remark: matchingRange.remark,
        };
    },
});

// Get grading scale for class
export const getForClass = query({
    args: { className: v.string() },
    handler: async (ctx, args) => {
        // Find scale that applies to this class
        const scales = await ctx.db.query("gradingScales").collect();

        const applicableScale = scales.find(
            s => s.applicableClasses.includes(args.className)
        );

        if (applicableScale) {
            const ranges = await ctx.db
                .query("gradeRanges")
                .withIndex("by_scale", (q) => q.eq("scaleId", applicableScale._id))
                .collect();

            return {
                id: applicableScale._id,
                name: applicableScale.name,
                applicableClasses: applicableScale.applicableClasses,
                isDefault: applicableScale.isDefault,
                ranges: ranges.map(r => ({
                    id: r._id,
                    grade: r.grade,
                    minScore: r.minScore,
                    maxScore: r.maxScore,
                    remark: r.remark,
                })),
            };
        }

        // Fall back to default scale (inline logic since getDefault is a registered query)
        const defaultScale = await ctx.db
            .query("gradingScales")
            .withIndex("by_default", (q) => q.eq("isDefault", true))
            .first();

        if (!defaultScale) return null;

        const defaultRanges = await ctx.db
            .query("gradeRanges")
            .withIndex("by_scale", (q) => q.eq("scaleId", defaultScale._id))
            .collect();

        return {
            id: defaultScale._id,
            name: defaultScale.name,
            applicableClasses: defaultScale.applicableClasses,
            isDefault: defaultScale.isDefault,
            ranges: defaultRanges.map(r => ({
                id: r._id,
                grade: r.grade,
                minScore: r.minScore,
                maxScore: r.maxScore,
                remark: r.remark,
            })),
        };
    },
});
