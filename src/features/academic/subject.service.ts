/**
 * Subject Service - Business logic for subject management
 * Migrated from Prisma to Convex
 * 
 * NOTE: This service is deprecated. All subject operations
 * are now handled by Convex functions in convex/subjects.ts
 */

import type { CreateSubjectInput, UpdateSubjectInput, SubjectResponse } from './types'

// Placeholder functions - functionality moved to Convex
export const subjectService = {
    /**
     * Get all subjects
     * @deprecated Use Convex query api.subjects.getAll instead
     */
    async findAll(_includeInactive = false): Promise<SubjectResponse[]> {
        throw new Error('Subject listing is now handled by Convex. Use api.subjects.getAll query.')
    },

    /**
     * Get subjects by category
     * @deprecated Use Convex query api.subjects.getByCategory instead
     */
    async findByCategory(_category: string): Promise<SubjectResponse[]> {
        throw new Error('Getting subjects by category is now handled by Convex.')
    },

    /**
     * Get a single subject by ID
     * @deprecated Use Convex query api.subjects.getById instead
     */
    async findById(_id: string): Promise<SubjectResponse | null> {
        throw new Error('Subject retrieval is now handled by Convex. Use api.subjects.getById query.')
    },

    /**
     * Get a subject by code
     * @deprecated Use Convex query api.subjects.getByCode instead
     */
    async findByCode(_code: string): Promise<SubjectResponse | null> {
        throw new Error('Getting subject by code is now handled by Convex.')
    },

    /**
     * Create a new subject
     * @deprecated Use Convex mutation api.subjects.create instead
     */
    async create(_data: CreateSubjectInput) {
        throw new Error('Subject creation is now handled by Convex. Use api.subjects.create mutation.')
    },

    /**
     * Update a subject
     * @deprecated Use Convex mutation api.subjects.update instead
     */
    async update(_id: string, _data: UpdateSubjectInput) {
        throw new Error('Subject update is now handled by Convex. Use api.subjects.update mutation.')
    },

    /**
     * Deactivate a subject (soft delete)
     * @deprecated Use Convex mutation api.subjects.update instead
     */
    async deactivate(_id: string) {
        throw new Error('Subject deactivation is now handled by Convex.')
    },

    /**
     * Activate a subject
     * @deprecated Use Convex mutation api.subjects.update instead
     */
    async activate(_id: string) {
        throw new Error('Subject activation is now handled by Convex.')
    },

    /**
     * Delete a subject permanently
     * @deprecated Use Convex mutation api.subjects.remove instead
     */
    async delete(_id: string): Promise<void> {
        throw new Error('Subject deletion is now handled by Convex.')
    },

    /**
     * Get subjects with assignment count for a session
     * @deprecated Use Convex queries instead
     */
    async findWithAssignmentCount(_sessionId: string) {
        throw new Error('Getting subjects with assignment count is now handled by Convex.')
    },
}
