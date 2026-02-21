// System configuration functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Default system configuration
const DEFAULT_CONFIG = {
    schoolName: "Olive Blessed Crest Academy",
    schoolAddress: "Plot 1 Collins Street, Federal Housing Estate M",
    schoolEmail: "obhschool@gmail.com",
    schoolPhone: "+234-803-445-8352",
    schoolMotto: "Excellence in Education",
    schoolLogo: "",
    reportCardTemplate: "default",
};

// Get all system config
export const getAll = query({
    args: {},
    handler: async (ctx) => {
        const configs = await ctx.db.query("systemConfig").collect();

        const config: Record<string, string> = { ...DEFAULT_CONFIG };

        for (const c of configs) {
            config[c.key] = c.value;
        }

        return config;
    },
});

// Get a specific config value
export const get = query({
    args: { key: v.string() },
    handler: async (ctx, args) => {
        const config = await ctx.db
            .query("systemConfig")
            .withIndex("by_key", (q) => q.eq("key", args.key))
            .first();

        if (config) {
            return config.value;
        }

        return DEFAULT_CONFIG[args.key as keyof typeof DEFAULT_CONFIG] || null;
    },
});

// Set a config value
export const set = mutation({
    args: {
        key: v.string(),
        value: v.string(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can update system config");
        }

        const existing = await ctx.db
            .query("systemConfig")
            .withIndex("by_key", (q) => q.eq("key", args.key))
            .first();

        if (existing) {
            await ctx.db.patch(existing._id, { value: args.value });
            return existing._id;
        } else {
            return await ctx.db.insert("systemConfig", {
                key: args.key,
                value: args.value,
            });
        }
    },
});

// Update multiple config values
export const updateMany = mutation({
    args: {
        config: v.record(v.string(), v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can update system config");
        }

        for (const [key, value] of Object.entries(args.config)) {
            const existing = await ctx.db
                .query("systemConfig")
                .withIndex("by_key", (q) => q.eq("key", key))
                .first();

            if (existing) {
                await ctx.db.patch(existing._id, { value });
            } else {
                await ctx.db.insert("systemConfig", { key, value });
            }
        }

        return true;
    },
});

// Initialize default config if not exists
export const initializeDefaults = mutation({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can initialize system config");
        }

        for (const [key, value] of Object.entries(DEFAULT_CONFIG)) {
            const existing = await ctx.db
                .query("systemConfig")
                .withIndex("by_key", (q) => q.eq("key", key))
                .first();

            if (!existing) {
                await ctx.db.insert("systemConfig", { key, value });
            }
        }

        return true;
    },
});
