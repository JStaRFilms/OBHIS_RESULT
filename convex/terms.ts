// Term management functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all terms
export const getAll = query({
    args: { sessionId: v.optional(v.id("academicSessions")) },
    handler: async (ctx, args) => {
        let terms;

        if (args.sessionId) {
            terms = await ctx.db
                .query("terms")
                .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId!))
                .collect();
        } else {
            terms = await ctx.db.query("terms").collect();
        }

        return terms.map(term => ({
            id: term._id,
            sessionId: term.sessionId,
            name: term.name,
            startDate: term.startDate,
            endDate: term.endDate,
            nextTermBegins: term.nextTermBegins,
            isCurrent: term.isCurrent,
        }));
    },
});

// Get current term
export const getCurrent = query({
    args: {},
    handler: async (ctx) => {
        const term = await ctx.db
            .query("terms")
            .withIndex("by_current", (q) => q.eq("isCurrent", true))
            .first();

        if (!term) return null;

        return {
            id: term._id,
            sessionId: term.sessionId,
            name: term.name,
            startDate: term.startDate,
            endDate: term.endDate,
            nextTermBegins: term.nextTermBegins,
            isCurrent: term.isCurrent,
        };
    },
});

// Get term by ID
export const getById = query({
    args: { id: v.id("terms") },
    handler: async (ctx, args) => {
        const term = await ctx.db.get(args.id);
        if (!term) return null;

        return {
            id: term._id,
            sessionId: term.sessionId,
            name: term.name,
            startDate: term.startDate,
            endDate: term.endDate,
            nextTermBegins: term.nextTermBegins,
            isCurrent: term.isCurrent,
        };
    },
});

// Get terms by session
export const getBySession = query({
    args: { sessionId: v.id("academicSessions") },
    handler: async (ctx, args) => {
        const terms = await ctx.db
            .query("terms")
            .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
            .collect();

        return terms.map(term => ({
            id: term._id,
            sessionId: term.sessionId,
            name: term.name,
            startDate: term.startDate,
            endDate: term.endDate,
            nextTermBegins: term.nextTermBegins,
            isCurrent: term.isCurrent,
        }));
    },
});

// Create term
export const create = mutation({
    args: {
        sessionId: v.id("academicSessions"),
        name: v.union(v.literal("FIRST"), v.literal("SECOND"), v.literal("THIRD")),
        startDate: v.number(),
        endDate: v.number(),
        nextTermBegins: v.optional(v.number()),
        isCurrent: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can create terms");
        }

        // Check if term already exists for this session
        const existing = await ctx.db
            .query("terms")
            .withIndex("by_session_name", (q) =>
                q.eq("sessionId", args.sessionId).eq("name", args.name)
            )
            .first();

        if (existing) {
            throw new Error("Term already exists for this session");
        }

        // If this is set as current, unset other current terms
        if (args.isCurrent) {
            const currentTerms = await ctx.db
                .query("terms")
                .withIndex("by_current", (q) => q.eq("isCurrent", true))
                .collect();

            for (const term of currentTerms) {
                await ctx.db.patch(term._id, { isCurrent: false });
            }
        }

        const termId = await ctx.db.insert("terms", {
            sessionId: args.sessionId,
            name: args.name,
            startDate: args.startDate,
            endDate: args.endDate,
            nextTermBegins: args.nextTermBegins,
            isCurrent: args.isCurrent ?? false,
        });

        return termId;
    },
});

// Update term
export const update = mutation({
    args: {
        id: v.id("terms"),
        name: v.optional(v.string()),
        startDate: v.optional(v.number()),
        endDate: v.optional(v.number()),
        nextTermBegins: v.optional(v.number()),
        isCurrent: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can update terms");
        }

        const { id, ...updates } = args;
        const cleanUpdates: Record<string, unknown> = {};

        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) {
                cleanUpdates[key] = value;
            }
        }

        // If setting as current, unset other current terms
        if (args.isCurrent) {
            const currentTerms = await ctx.db
                .query("terms")
                .withIndex("by_current", (q) => q.eq("isCurrent", true))
                .collect();

            for (const term of currentTerms) {
                if (term._id !== id) {
                    await ctx.db.patch(term._id, { isCurrent: false });
                }
            }
        }

        await ctx.db.patch(id, cleanUpdates);
        return id;
    },
});

// Delete term
export const remove = mutation({
    args: { id: v.id("terms") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can delete terms");
        }

        // Check if term has scores
        const scores = await ctx.db
            .query("subjectScores")
            .withIndex("by_term", (q) => q.eq("termId", args.id))
            .collect();

        if (scores.length > 0) {
            throw new Error("Cannot delete term with existing scores");
        }

        await ctx.db.delete(args.id);
        return args.id;
    },
});

// Set current term
export const setCurrent = mutation({
    args: { id: v.id("terms") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can set current term");
        }

        // Unset all current terms
        const currentTerms = await ctx.db
            .query("terms")
            .withIndex("by_current", (q) => q.eq("isCurrent", true))
            .collect();

        for (const term of currentTerms) {
            await ctx.db.patch(term._id, { isCurrent: false });
        }

        // Set the new current term
        await ctx.db.patch(args.id, { isCurrent: true });
        return args.id;
    },
});

// Get term with session info
export const getWithSession = query({
    args: { id: v.id("terms") },
    handler: async (ctx, args) => {
        const term = await ctx.db.get(args.id);
        if (!term) return null;

        const session = await ctx.db.get(term.sessionId);

        return {
            id: term._id,
            sessionId: term.sessionId,
            name: term.name,
            startDate: term.startDate,
            endDate: term.endDate,
            nextTermBegins: term.nextTermBegins,
            isCurrent: term.isCurrent,
            session: session ? {
                id: session._id,
                name: session.name,
                startDate: session.startDate,
                endDate: session.endDate,
                isCurrent: session.isCurrent,
            } : null,
        };
    },
});
