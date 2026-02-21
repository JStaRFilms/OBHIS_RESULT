/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
    ApiFromModules,
    FilterApi,
    FunctionReference,
} from "convex/server";
import type * as users from "../users.js";
import type * as students from "../students.js";
import type * as sessions from "../sessions.js";
import type * as terms from "../terms.js";
import type * as subjects from "../subjects.js";
import type * as scores from "../scores.js";
import type * as gradingScales from "../gradingScales.js";
import type * as teachers from "../teachers.js";
import type * as parents from "../parents.js";
import type * as portal from "../portal.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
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
}>;
export declare const api: FilterApi<
    typeof fullApi,
    FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
    typeof fullApi,
    FunctionReference<any, "internal">
>;
