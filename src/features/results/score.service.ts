/**
 * Score Service - Business Logic for Result Entry
 * Migrated from Prisma to Convex
 * 
 * NOTE: This service is deprecated. All score operations
 * are now handled by Convex functions in convex/scores.ts
 */

import type {
    ScoreInput,
    StudentScoreRow,
    BulkScoreSave,
    BulkScoreResponse,
    TeacherAssignment,
    ScoreListResponse
} from './types'

// Placeholder functions - functionality moved to Convex
export const scoreService = {
    /**
     * Get all subjects assigned to a teacher with their assigned classes
     * @deprecated Use Convex query api.teachers.getAssignments instead
     */
    async getTeacherAssignments(_teacherId: string): Promise<TeacherAssignment[]> {
        throw new Error('Teacher assignments are now handled by Convex.')
    },

    /**
     * Verify that a teacher is assigned to a subject and class
     * @deprecated Use Convex queries instead
     */
    async verifyTeacherAssignment(
        _teacherId: string,
        _subjectId: string,
        _className: string
    ): Promise<boolean> {
        throw new Error('Teacher assignment verification is now handled by Convex.')
    },

    /**
     * Get all students in a class with their scores for a subject/term
     * @deprecated Use Convex query api.scores.getForEntry instead
     */
    async getScoresForEntry(
        _termId: string,
        _subjectId: string,
        _className: string
    ): Promise<ScoreListResponse> {
        throw new Error('Score entry is now handled by Convex.')
    },

    /**
     * Save or submit scores in bulk
     * @deprecated Use Convex mutation api.scores.saveBulk instead
     */
    async saveBulkScores(
        _data: BulkScoreSave,
        _userId: string,
        _teacherId: string
    ): Promise<BulkScoreResponse> {
        throw new Error('Bulk score saving is now handled by Convex.')
    },

    /**
     * Update a single score (only if in DRAFT status)
     * @deprecated Use Convex mutation api.scores.update instead
     */
    async updateScore(
        _scoreId: string,
        _data: Partial<ScoreInput>,
        _userId: string,
        _teacherId: string
    ): Promise<{ success: boolean; message: string }> {
        throw new Error('Score updating is now handled by Convex.')
    },

    /**
     * Save psychomotor skills for a student
     * @deprecated Use Convex mutations instead
     */
    async savePsychomotor(
        _studentId: string,
        _termId: string,
        _psychomotor: Record<string, string>
    ): Promise<void> {
        throw new Error('Psychomotor saving is now handled by Convex.')
    },

    /**
     * Save affective domain ratings for a student
     * @deprecated Use Convex mutations instead
     */
    async saveAffectiveDomain(
        _studentId: string,
        _termId: string,
        _affectiveDomain: Record<string, number>
    ): Promise<void> {
        throw new Error('Affective domain saving is now handled by Convex.')
    },

    /**
     * Save teacher comment for a student
     * @deprecated Use Convex mutations instead
     */
    async saveTeacherComment(
        _studentId: string,
        _termId: string,
        _comment: string
    ): Promise<void> {
        throw new Error('Teacher comment saving is now handled by Convex.')
    },

    /**
     * Get term result for a student
     * @deprecated Use Convex queries instead
     */
    async getTermResult(
        _studentId: string,
        _termId: string
    ) {
        throw new Error('Getting term result is now handled by Convex.')
    },
}
