// User management functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get current authenticated user
export const getCurrentUser = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return null;

        const user = await ctx.db.get(userId);
        if (!user || !user.isActive) return null;

        return {
            id: user._id,
            email: user.email,
            name: user.name,
            role: user.role,
            isActive: user.isActive,
        };
    },
});

// Get user by ID
export const getById = query({
    args: { id: v.id("users") },
    handler: async (ctx, args) => {
        const user = await ctx.db.get(args.id);
        if (!user) return null;

        return {
            id: user._id,
            email: user.email,
            name: user.name,
            role: user.role,
            isActive: user.isActive,
        };
    },
});

// Get all users (admin only)
export const getAll = query({
    args: {
        role: v.optional(v.union(v.literal("ADMIN"), v.literal("TEACHER"), v.literal("PARENT"), v.literal("STUDENT"))),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return [];

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            return [];
        }

        let users;

        if (args.role) {
            // Use index for role filtering, then apply isActive filter at DB level
            let query = ctx.db
                .query("users")
                .withIndex("by_role", (q) => q.eq("role", args.role!));

            if (args.isActive !== undefined) {
                query = query.filter((q) => q.eq(q.field("isActive"), args.isActive));
            }

            users = await query.collect();
        } else {
            // No role filter - apply isActive filter at DB level if provided
            let query = ctx.db.query("users");

            if (args.isActive !== undefined) {
                query = query.filter((q) => q.eq(q.field("isActive"), args.isActive));
            }

            users = await query.collect();
        }

        return users.map(user => ({
            id: user._id,
            email: user.email,
            name: user.name,
            role: user.role,
            isActive: user.isActive,
        }));
    },
});

// Update user
export const update = mutation({
    args: {
        id: v.id("users"),
        name: v.optional(v.string()),
        role: v.optional(v.string()),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser) throw new Error("User not found");

        // Only admins can update other users, or users can update themselves
        if (currentUser.role !== "ADMIN" && currentUser._id !== args.id) {
            throw new Error("Not authorized to update this user");
        }

        const updates: Record<string, unknown> = {};
        if (args.name !== undefined) updates.name = args.name;
        if (args.isActive !== undefined) updates.isActive = args.isActive;

        // Only admins can change roles
        if (args.role !== undefined && currentUser.role === "ADMIN") {
            updates.role = args.role;
        }

        await ctx.db.patch(args.id, updates);
        return args.id;
    },
});

// Delete user (admin only - soft delete)
export const remove = mutation({
    args: { id: v.id("users") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can delete users");
        }

        // Soft delete by setting isActive to false
        await ctx.db.patch(args.id, { isActive: false });
        return args.id;
    },
});

// Get users by role
export const getByRole = query({
    args: { role: v.union(v.literal("ADMIN"), v.literal("TEACHER"), v.literal("PARENT"), v.literal("STUDENT")) },
    handler: async (ctx, args) => {
        const users = await ctx.db
            .query("users")
            .withIndex("by_role", (q) => q.eq("role", args.role))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        return users.map(user => ({
            id: user._id,
            email: user.email,
            name: user.name,
            role: user.role,
        }));
    },
});

// Check if user is admin
export const isAdmin = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) return false;

        const user = await ctx.db.get(userId);
        return user?.role === "ADMIN";
    },
});
