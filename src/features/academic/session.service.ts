/**
 * Session Service - Business logic for academic session management
 * Migrated from Prisma to Convex
 * 
 * NOTE: This service is deprecated. All session operations
 * are now handled by Convex functions in convex/sessions.ts
 */

import type {
    CreateAcademicSessionInput,
    UpdateAcademicSessionInput,
    AcademicSessionResponse,
} from './types'

// Placeholder functions - functionality moved to Convex
export const sessionService = {
    /**
     * Get all academic sessions with their terms
     * @deprecated Use Convex query api.sessions.getAll instead
     */
    async findAll(): Promise<AcademicSessionResponse[]> {
        throw new Error('Session listing is now handled by Convex. Use api.sessions.getAll query.')
    },

    /**
     * Get a single session by ID
     * @deprecated Use Convex query api.sessions.getById instead
     */
    async findById(_id: string): Promise<AcademicSessionResponse | null> {
        throw new Error('Session retrieval is now handled by Convex. Use api.sessions.getById query.')
    },

    /**
     * Get the current active session
     * @deprecated Use Convex query api.sessions.getCurrent instead
     */
    async findCurrent(): Promise<AcademicSessionResponse | null> {
        throw new Error('Getting current session is now handled by Convex. Use api.sessions.getCurrent query.')
    },

    /**
     * Create a new academic session
     * @deprecated Use Convex mutation api.sessions.create instead
     */
    async create(_data: CreateAcademicSessionInput) {
        throw new Error('Session creation is now handled by Convex. Use api.sessions.create mutation.')
    },

    /**
     * Update an academic session
     * @deprecated Use Convex mutation api.sessions.update instead
     */
    async update(_id: string, _data: UpdateAcademicSessionInput) {
        throw new Error('Session update is now handled by Convex. Use api.sessions.update mutation.')
    },

    /**
     * Set a session as current
     * @deprecated Use Convex mutation api.sessions.setCurrent instead
     */
    async setCurrent(_id: string) {
        throw new Error('Setting current session is now handled by Convex. Use api.sessions.setCurrent mutation.')
    },

    /**
     * Delete an academic session
     * @deprecated Use Convex mutation api.sessions.remove instead
     */
    async delete(_id: string): Promise<void> {
        throw new Error('Session deletion is now handled by Convex. Use api.sessions.remove mutation.')
    },

    /**
     * Get session with current term
     * @deprecated Use Convex queries instead
     */
    async findWithCurrentTerm(_id: string) {
        throw new Error('Getting session with term is now handled by Convex.')
    },
}
