// Convex Auth Configuration
// Password-based authentication for OBHIS Result Management System

import { convexAuth, getAuthUserId } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import { Anonymous } from "@convex-dev/auth/providers/Anonymous";
import { query } from "./_generated/server";
import type { Value } from "convex/values";

// Custom query to get user with role info
const getUser = query({
    args: {},
    handler: async (ctx) => {
        const userId = await getAuthUserId(ctx);
        if (!userId) {
            return null;
        }
        // Get the user document using the internal ID managed by Convex Auth
        return await ctx.db.get(userId);
    },
});

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
    providers: [
        Password({
            profile(params) {
                // Extract values safely from the params record
                const email = typeof params.email === "string" ? params.email : "";
                const roleValue = typeof params.role === "string" ? params.role : "STUDENT";
                const nameValue = typeof params.name === "string" ? params.name : undefined;

                // Validate role is one of the allowed values
                const validRoles = ["ADMIN", "TEACHER", "PARENT", "STUDENT"] as const;
                const role = validRoles.includes(roleValue as typeof validRoles[number])
                    ? (roleValue as typeof validRoles[number])
                    : "STUDENT";

                const userProfile: Record<string, Value> & { email: string } = {
                    email,
                    role,
                    isActive: true,
                };

                if (nameValue) {
                    userProfile.name = nameValue;
                }
                return userProfile;
            },
        }),
        Anonymous(),
    ],
});

// Export the user query for use in components
export { getUser };
