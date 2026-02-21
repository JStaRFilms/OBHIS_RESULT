/**
 * Term Service - Business logic for term management
 * Migrated from Prisma to Convex
 * 
 * NOTE: This service is deprecated. All term operations
 * are now handled by Convex functions in convex/terms.ts
 */

import type { CreateTermInput, UpdateTermInput, TermResponse } from './types'

// Placeholder functions - functionality moved to Convex
export const termService = {
    /**
     * Get all terms for a session
     * @deprecated Use Convex query api.terms.getBySession instead
     */
    async findBySession(_sessionId: string): Promise<TermResponse[]> {
        throw new Error('Term listing is now handled by Convex. Use api.terms.getBySession query.')
    },

    /**
     * Get a single term by ID
     * @deprecated Use Convex query api.terms.getById instead
     */
    async findById(_id: string): Promise<TermResponse | null> {
        throw new Error('Term retrieval is now handled by Convex. Use api.terms.getById query.')
    },

    /**
     * Get the current active term
     * @deprecated Use Convex query api.terms.getCurrent instead
     */
    async findCurrent(): Promise<TermResponse | null> {
        throw new Error('Getting current term is now handled by Convex. Use api.terms.getCurrent query.')
    },

    /**
     * Create a new term
     * @deprecated Use Convex mutation api.terms.create instead
     */
    async create(_data: CreateTermInput) {
        throw new Error('Term creation is now handled by Convex. Use api.terms.create mutation.')
    },

    /**
     * Update a term
     * @deprecated Use Convex mutation api.terms.update instead
     */
    async update(_id: string, _data: UpdateTermInput) {
        throw new Error('Term update is now handled by Convex. Use api.terms.update mutation.')
    },

    /**
     * Set a term as current
     * @deprecated Use Convex mutation api.terms.setCurrent instead
     */
    async setCurrent(_id: string) {
        throw new Error('Setting current term is now handled by Convex. Use api.terms.setCurrent mutation.')
    },

    /**
     * Delete a term
     * @deprecated Use Convex mutation api.terms.remove instead
     */
    async delete(_id: string): Promise<void> {
        throw new Error('Term deletion is now handled by Convex. Use api.terms.remove mutation.')
    },

    /**
     * Get term with session info
     * @deprecated Use Convex queries instead
     */
    async findWithSession(_id: string) {
        throw new Error('Getting term with session is now handled by Convex.')
    },
}
