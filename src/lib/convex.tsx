// Convex client configuration for OBHIS Result Management System

"use client";

import { ConvexReactClient, ConvexProvider, useQuery } from "convex/react";
import { ReactNode, ReactElement } from "react";

// Initialize Convex client with validation
const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!convexUrl) {
    throw new Error(
        "Missing NEXT_PUBLIC_CONVEX_URL environment variable. " +
        "Run `npx convex dev` to get your Convex deployment URL, " +
        "then add it to .env.local"
    );
}
const convex = new ConvexReactClient(convexUrl);

// Convex provider wrapper
export function ConvexProviderWithAuth({ children }: { children: ReactNode }): ReactElement {
    return (
        <ConvexProvider client={convex}>
            {children}
        </ConvexProvider>
    );
}

// Re-export useQuery as useConvexQuery for convenience
export const useConvexQuery = useQuery;

export { convex };
