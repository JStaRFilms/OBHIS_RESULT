/**
 * Approval Service - Business Logic for Result Approval Workflow
 * Migrated from Prisma to Convex
 * 
 * NOTE: This service is deprecated. All approval operations
 * are now handled by Convex functions in convex/scores.ts
 */

import type { SubjectScoreStatus } from './types'

// ==================== Types ====================

export interface ApprovalQueueItem {
    id: string
    className: string
    subjectId: string
    subjectName: string
    subjectCode: string
    teacherId: string
    teacherName: string
    termId: string
    termName: string
    sessionId: string
    sessionName: string
    status: SubjectScoreStatus
    submittedAt: Date | null
    studentCount: number
    averageScore: number
    approvedById: string | null
    approvedAt: Date | null
    rejectedById: string | null
    rejectedAt: Date | null
    rejectionReason: string | null
}

export interface ApprovalQueueStats {
    totalSubmissions: number
    approved: number
    pending: number
    notSubmitted: number
}

export interface ApprovalQueueResponse {
    stats: ApprovalQueueStats
    items: ApprovalQueueItem[]
}

export interface SubjectReviewStudent {
    studentId: string
    regNo: string
    firstName: string
    lastName: string
    middleName: string | null
    ca1: number
    ca2: number
    ca3: number
    exam: number
    total: number
    grade: string
    status: SubjectScoreStatus
}

export interface SubjectReviewResponse {
    context: {
        termId: string
        termName: string
        sessionId: string
        sessionName: string
        subjectId: string
        subjectName: string
        subjectCode: string
        className: string
    }
    teacher: {
        id: string
        name: string
    }
    submittedAt: Date | null
    status: SubjectScoreStatus
    statistics: {
        studentCount: number
        averageScore: number
        highestScore: number
        lowestScore: number
        gradeDistribution: Record<string, number>
    }
    students: SubjectReviewStudent[]
}

export interface ApproveResult {
    success: boolean
    approvedCount: number
    message: string
}

export interface RejectResult {
    success: boolean
    rejectedCount: number
    message: string
}

export interface PublishResult {
    success: boolean
    publishedCount: number
    message: string
}

// ==================== Placeholder Functions ====================

/**
 * Get the approval queue for a term
 * @deprecated Use Convex queries instead
 */
export async function getApprovalQueue(_termId?: string): Promise<ApprovalQueueResponse> {
    throw new Error('Approval queue is now handled by Convex. Use Convex queries.')
}

/**
 * Get detailed scores for a subject/class for review
 * @deprecated Use Convex queries instead
 */
export async function getSubjectForReview(
    _termId: string,
    _className: string,
    _subjectId: string
): Promise<SubjectReviewResponse | null> {
    throw new Error('Subject review is now handled by Convex. Use Convex queries.')
}

/**
 * Approve all scores for a subject/class
 * @deprecated Use Convex mutations instead
 */
export async function approveSubjectScores(
    _termId: string,
    _className: string,
    _subjectId: string,
    _adminId: string
): Promise<ApproveResult> {
    throw new Error('Score approval is now handled by Convex. Use Convex mutations.')
}

/**
 * Reject scores for a subject/class
 * @deprecated Use Convex mutations instead
 */
export async function rejectSubjectScores(
    _termId: string,
    _className: string,
    _subjectId: string,
    _adminId: string,
    _reason: string
): Promise<RejectResult> {
    throw new Error('Score rejection is now handled by Convex. Use Convex mutations.')
}

/**
 * Publish results for a class
 * @deprecated Use Convex mutations instead
 */
export async function publishClassResults(
    _termId: string,
    _className: string,
    _adminId: string
): Promise<PublishResult> {
    throw new Error('Result publishing is now handled by Convex. Use Convex mutations.')
}

/**
 * Publish results for a single student
 * @deprecated Use Convex mutations instead
 */
export async function publishStudentResult(
    _termId: string,
    _studentId: string
): Promise<PublishResult> {
    throw new Error('Result publishing is now handled by Convex. Use Convex mutations.')
}

/**
 * Get all classes that have submitted results for a term
 * @deprecated Use Convex queries instead
 */
export async function getClassesWithResults(_termId: string): Promise<string[]> {
    throw new Error('Getting classes with results is now handled by Convex.')
}

/**
 * Check if a class has all results ready for publishing
 * @deprecated Use Convex queries instead
 */
export async function isClassReadyForPublishing(_termId: string, _className: string): Promise<boolean> {
    throw new Error('Checking publish readiness is now handled by Convex.')
}
