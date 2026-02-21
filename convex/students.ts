// Student management functions for OBHIS Result Management System

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Generate registration number
function generateRegNo(session: string): string {
    const year = session.split("/")[0]?.slice(2) || "00";
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `OBH/${year}/${random}`;
}

// Get all students
export const getAll = query({
    args: {
        isActive: v.optional(v.boolean()),
        currentClass: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        let students;

        if (args.currentClass) {
            // Use index for class filtering, then apply isActive filter at DB level
            let query = ctx.db
                .query("students")
                .withIndex("by_class", (q) => q.eq("currentClass", args.currentClass!));

            if (args.isActive !== undefined) {
                query = query.filter((q) => q.eq(q.field("isActive"), args.isActive));
            }

            students = await query.collect();
        } else {
            // No class filter - apply isActive filter at DB level if provided
            let query = ctx.db.query("students");

            if (args.isActive !== undefined) {
                query = query.filter((q) => q.eq(q.field("isActive"), args.isActive));
            }

            students = await query.collect();
        }

        return students.map(student => ({
            id: student._id,
            regNo: student.regNo,
            firstName: student.firstName,
            lastName: student.lastName,
            middleName: student.middleName,
            dateOfBirth: student.dateOfBirth,
            gender: student.gender,
            currentClass: student.currentClass,
            house: student.house,
            address: student.address,
            bloodGroup: student.bloodGroup,
            medicalConditions: student.medicalConditions,
            isActive: student.isActive,
            admissionSession: student.admissionSession,
            userId: student.userId,
        }));
    },
});

// Get student by ID
export const getById = query({
    args: { id: v.id("students") },
    handler: async (ctx, args) => {
        const student = await ctx.db.get(args.id);
        if (!student) return null;

        return {
            id: student._id,
            regNo: student.regNo,
            firstName: student.firstName,
            lastName: student.lastName,
            middleName: student.middleName,
            dateOfBirth: student.dateOfBirth,
            gender: student.gender,
            currentClass: student.currentClass,
            house: student.house,
            address: student.address,
            bloodGroup: student.bloodGroup,
            medicalConditions: student.medicalConditions,
            isActive: student.isActive,
            admissionSession: student.admissionSession,
            userId: student.userId,
        };
    },
});

// Get student by registration number
export const getByRegNo = query({
    args: { regNo: v.string() },
    handler: async (ctx, args) => {
        const student = await ctx.db
            .query("students")
            .withIndex("by_regNo", (q) => q.eq("regNo", args.regNo))
            .first();

        if (!student) return null;

        return {
            id: student._id,
            regNo: student.regNo,
            firstName: student.firstName,
            lastName: student.lastName,
            middleName: student.middleName,
            dateOfBirth: student.dateOfBirth,
            gender: student.gender,
            currentClass: student.currentClass,
            house: student.house,
            address: student.address,
            bloodGroup: student.bloodGroup,
            medicalConditions: student.medicalConditions,
            isActive: student.isActive,
            admissionSession: student.admissionSession,
            userId: student.userId,
        };
    },
});

// Create student
export const create = mutation({
    args: {
        firstName: v.string(),
        lastName: v.string(),
        middleName: v.optional(v.string()),
        dateOfBirth: v.number(),
        gender: v.union(v.literal("MALE"), v.literal("FEMALE")),
        currentClass: v.string(),
        house: v.union(v.literal("YELLOW"), v.literal("BLUE"), v.literal("RED"), v.literal("GREEN"), v.literal("PURPLE")),
        address: v.optional(v.string()),
        bloodGroup: v.optional(v.string()),
        medicalConditions: v.optional(v.string()),
        admissionSession: v.string(),
        regNo: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || (currentUser.role !== "ADMIN" && currentUser.role !== "TEACHER")) {
            throw new Error("Not authorized to create students");
        }

        // Generate or use provided regNo
        const regNo = args.regNo || generateRegNo(args.admissionSession);

        // Check if regNo already exists
        const existing = await ctx.db
            .query("students")
            .withIndex("by_regNo", (q) => q.eq("regNo", regNo))
            .first();

        if (existing) {
            throw new Error("Registration number already exists");
        }

        const studentId = await ctx.db.insert("students", {
            regNo,
            firstName: args.firstName,
            lastName: args.lastName,
            middleName: args.middleName,
            dateOfBirth: args.dateOfBirth,
            gender: args.gender,
            currentClass: args.currentClass,
            house: args.house,
            address: args.address,
            bloodGroup: args.bloodGroup,
            medicalConditions: args.medicalConditions,
            isActive: true,
            admissionSession: args.admissionSession,
            userId: undefined,
        });

        return { id: studentId, regNo };
    },
});

// Update student
export const update = mutation({
    args: {
        id: v.id("students"),
        firstName: v.optional(v.string()),
        lastName: v.optional(v.string()),
        middleName: v.optional(v.string()),
        dateOfBirth: v.optional(v.number()),
        gender: v.optional(v.string()),
        currentClass: v.optional(v.string()),
        house: v.optional(v.string()),
        address: v.optional(v.string()),
        bloodGroup: v.optional(v.string()),
        medicalConditions: v.optional(v.string()),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || (currentUser.role !== "ADMIN" && currentUser.role !== "TEACHER")) {
            throw new Error("Not authorized to update students");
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

// Delete student (soft delete)
export const remove = mutation({
    args: { id: v.id("students") },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) throw new Error("Not authenticated");

        const currentUser = await ctx.db.get(userId);
        if (!currentUser || currentUser.role !== "ADMIN") {
            throw new Error("Only admins can delete students");
        }

        await ctx.db.patch(args.id, { isActive: false });
        return args.id;
    },
});

// Get students by class
export const getByClass = query({
    args: { currentClass: v.string() },
    handler: async (ctx, args) => {
        const students = await ctx.db
            .query("students")
            .withIndex("by_class", (q) => q.eq("currentClass", args.currentClass))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        return students.map(student => ({
            id: student._id,
            regNo: student.regNo,
            firstName: student.firstName,
            lastName: student.lastName,
            middleName: student.middleName,
            gender: student.gender,
            currentClass: student.currentClass,
            house: student.house,
        }));
    },
});

// Get student with parents
export const getWithParents = query({
    args: { id: v.id("students") },
    handler: async (ctx, args) => {
        const student = await ctx.db.get(args.id);
        if (!student) return null;

        // Get parent relationships
        const studentParents = await ctx.db
            .query("studentParents")
            .withIndex("by_student", (q) => q.eq("studentId", args.id))
            .collect();

        // Get parent details
        const parents = await Promise.all(
            studentParents.map(async (sp) => {
                const parent = await ctx.db.get(sp.parentId);
                const user = parent?.userId ? await ctx.db.get(parent.userId) : null;
                return {
                    id: parent?._id,
                    relationship: sp.relationship,
                    isPrimary: sp.isPrimary,
                    phone: parent?.phone,
                    address: parent?.address,
                    name: user?.name,
                    email: user?.email,
                };
            })
        );

        return {
            id: student._id,
            regNo: student.regNo,
            firstName: student.firstName,
            lastName: student.lastName,
            middleName: student.middleName,
            dateOfBirth: student.dateOfBirth,
            gender: student.gender,
            currentClass: student.currentClass,
            house: student.house,
            address: student.address,
            bloodGroup: student.bloodGroup,
            medicalConditions: student.medicalConditions,
            isActive: student.isActive,
            admissionSession: student.admissionSession,
            parents,
        };
    },
});

// Get unique classes
export const getClasses = query({
    args: {},
    handler: async (ctx) => {
        const students = await ctx.db
            .query("students")
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        const classes = [...new Set(students.map(s => s.currentClass))];
        return classes.sort();
    },
});

// Search students
export const search = query({
    args: { query: v.string() },
    handler: async (ctx, args) => {
        // Use search index for full-text search on firstName
        // The search index "search_students" has:
        // - searchField: "firstName"
        // - filterFields: ["lastName", "regNo"]
        const students = await ctx.db
            .query("students")
            .withSearchIndex("search_students", (q) =>
                q.search("firstName", args.query)
                    .eq("isActive", true)
            )
            .collect();

        return students.map(student => ({
            id: student._id,
            regNo: student.regNo,
            firstName: student.firstName,
            lastName: student.lastName,
            middleName: student.middleName,
            currentClass: student.currentClass,
        }));
    },
});
