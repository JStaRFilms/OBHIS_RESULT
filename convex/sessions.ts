// Academic Session management functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all academic sessions
export const getAll = query({
    args: {},
    handler: async (ctx) => {
        const sessions = await ctx.db.query("academicSessions").collect();
        return sessions.map(session => ({
            id: session._id,
            name: session.name,
            startDate: session.startDate,
            endDate: session.endDate,
            isCurrent: session.isCurrent,
        }));
    },
});

// Get current session
export const getCurrent = query({
    args: {},
    handler: async (ctx) => {
        const session = await ctx.db
            .query("academicSessions")
            .withIndex("by_current", (q) => q.eq("isCurrent", true))
            .first();

        if (!session) return null;

        return {
            id: session._id,
            name: session.name,
            startDate: session.startDate,
            endDate: session.endDate,
            isCurrent: session.isCurrent,
        };
    },
});

// Get session by ID
export const getById = query({
    args: { id: v.id("academicSessions") },
    handler: async (ctx, args) => {
        const session = await ctx.db.get(args.id);
        if (!session) return null;

        return {
            id: session._id,
            name: session.name,
            startDate: session.startDate,
            endDate: session.endDate,
            isCurrent: session.isCurrent,
        };
    },
});

// Create academic session
export const create = mutation({
    args: {
        name: v.string(),
        startDate: v.number(),
        endDate: v.number(),
        isCurrent: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can create sessions");
        }

        // Check if session name already exists
        const existing = await ctx.db
            .query("academicSessions")
            .withIndex("by_name", (q) => q.eq("name", args.name))
            .first();

        if (existing) {
            throw new Error("Session name already exists");
        }

        // If this is set as current, unset other current sessions
        if (args.isCurrent) {
            const currentSessions = await ctx.db
                .query("academicSessions")
                .withIndex("by_current", (q) => q.eq("isCurrent", true))
                .collect();

            for (const session of currentSessions) {
                await ctx.db.patch(session._id, { isCurrent: false });
            }
        }

        const sessionId = await ctx.db.insert("academicSessions", {
            name: args.name,
            startDate: args.startDate,
            endDate: args.endDate,
            isCurrent: args.isCurrent ?? false,
        });

        return sessionId;
    },
});

// Update academic session
export const update = mutation({
    args: {
        id: v.id("academicSessions"),
        name: v.optional(v.string()),
        startDate: v.optional(v.number()),
        endDate: v.optional(v.number()),
        isCurrent: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can update sessions");
        }

        const { id, ...updates } = args;
        const cleanUpdates: Record<string, unknown> = {};

        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) {
                cleanUpdates[key] = value;
            }
        }

        // If setting as current, unset other current sessions
        if (args.isCurrent) {
            const currentSessions = await ctx.db
                .query("academicSessions")
                .withIndex("by_current", (q) => q.eq("isCurrent", true))
                .collect();

            for (const session of currentSessions) {
                if (session._id !== id) {
                    await ctx.db.patch(session._id, { isCurrent: false });
                }
            }
        }

        await ctx.db.patch(id, cleanUpdates);
        return id;
    },
});

// Delete academic session
export const remove = mutation({
    args: { id: v.id("academicSessions") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can delete sessions");
        }

        // Check if session has terms
        const terms = await ctx.db
            .query("terms")
            .withIndex("by_session", (q) => q.eq("sessionId", args.id))
            .collect();

        if (terms.length > 0) {
            throw new Error("Cannot delete session with existing terms");
        }

        await ctx.db.delete(args.id);
        return args.id;
    },
});

// Set current session
export const setCurrent = mutation({
    args: { id: v.id("academicSessions") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can set current session");
        }

        // Unset all current sessions
        const currentSessions = await ctx.db
            .query("academicSessions")
            .withIndex("by_current", (q) => q.eq("isCurrent", true))
            .collect();

        for (const session of currentSessions) {
            await ctx.db.patch(session._id, { isCurrent: false });
        }

        // Set the new current session
        await ctx.db.patch(args.id, { isCurrent: true });
        return args.id;
    },
});
