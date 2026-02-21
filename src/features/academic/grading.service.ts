/**
 * Grading Service - Business logic for grading scale management
 * Migrated from Prisma to Convex
 * 
 * NOTE: This service is deprecated. All grading operations
 * are now handled by Convex functions in convex/gradingScales.ts
 */

import type { CreateGradingScaleInput, UpdateGradingScaleInput, GradingScaleResponse } from './types'

// Placeholder functions - functionality moved to Convex
export const gradingService = {
    /**
     * Get all grading scales
     * @deprecated Use Convex query api.gradingScales.getAll instead
     */
    async findAll(): Promise<GradingScaleResponse[]> {
        throw new Error('Grading scale listing is now handled by Convex. Use api.gradingScales.getAll query.')
    },

    /**
     * Get a single grading scale by ID
     * @deprecated Use Convex query api.gradingScales.getById instead
     */
    async findById(_id: string): Promise<GradingScaleResponse | null> {
        throw new Error('Grading scale retrieval is now handled by Convex.')
    },

    /**
     * Get the default grading scale
     * @deprecated Use Convex query api.gradingScales.getDefault instead
     */
    async findDefault(): Promise<GradingScaleResponse | null> {
        throw new Error('Getting default grading scale is now handled by Convex.')
    },

    /**
     * Create a new grading scale
     * @deprecated Use Convex mutation api.gradingScales.create instead
     */
    async create(_data: CreateGradingScaleInput) {
        throw new Error('Grading scale creation is now handled by Convex.')
    },

    /**
     * Update a grading scale
     * @deprecated Use Convex mutation api.gradingScales.update instead
     */
    async update(_id: string, _data: UpdateGradingScaleInput) {
        throw new Error('Grading scale update is now handled by Convex.')
    },

    /**
     * Delete a grading scale
     * @deprecated Use Convex mutation api.gradingScales.remove instead
     */
    async delete(_id: string): Promise<void> {
        throw new Error('Grading scale deletion is now handled by Convex.')
    },

    /**
     * Add grade range to a scale
     * @deprecated Use Convex mutations instead
     */
    async addGradeRange(_scaleId: string, _grade: string, _minScore: number, _maxScore: number, _remark: string) {
        throw new Error('Adding grade range is now handled by Convex.')
    },

    /**
     * Remove grade range from a scale
     * @deprecated Use Convex mutations instead
     */
    async removeGradeRange(_scaleId: string, _gradeRangeId: string) {
        throw new Error('Removing grade range is now handled by Convex.')
    },

    /**
     * Set a grading scale as default
     * @deprecated Use Convex mutations instead
     */
    async setDefault(_id: string) {
        throw new Error('Setting default scale is now handled by Convex.')
    },

    /**
     * Initialize default grading scale
     * @deprecated Use Convex mutations instead
     */
    async initializeDefault() {
        throw new Error('Initializing default scale is now handled by Convex.')
    },

    /**
     * Get grading scale for a class
     * @deprecated Use Convex queries instead
     */
    async findByClass(_className: string): Promise<GradingScaleResponse | null> {
        throw new Error('Getting scale by class is now handled by Convex.')
    },
}
