/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * USAGE:
 *  import { api } from "convex/_generated/api";
 *  const result = await ctx.runQuery(api.myFunction, args);
 */
import type * as users from "../users";
import type * as students from "../students";
import type * as sessions from "../sessions";
import type * as terms from "../terms";
import type * as subjects from "../subjects";
import type * as scores from "../scores";
import type * as gradingScales from "../gradingScales";
import type * as teachers from "../teachers";
import type * as parents from "../parents";
import type * as portal from "../portal";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const result = await ctx.runQuery(api.myFunction, args);
 * ```
 */
export const api: {
    users: typeof users;
    students: typeof students;
    sessions: typeof sessions;
    terms: typeof terms;
    subjects: typeof subjects;
    scores: typeof scores;
    gradingScales: typeof gradingScales;
    teachers: typeof teachers;
    parents: typeof parents;
    portal: typeof portal;
};

export type Api = typeof api;
