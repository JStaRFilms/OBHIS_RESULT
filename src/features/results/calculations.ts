/**
 * Calculations - Grade and Score Calculation Utilities
 * 
 * NOTE: This file is still functional - the calculation functions
 * don't need database access. They are used by Convex functions.
 */

// ==================== Score Calculations ====================

/**
 * Calculate total score from CA scores and exam
 */
export function calculateTotal(ca1: number, ca2: number, ca3: number, exam: number): number {
    return ca1 + ca2 + ca3 + exam
}

/**
 * Calculate grade from total score using default grading scale
 * This is a fallback when no grading scale is configured
 */
export function calculateGradeDefault(total: number): string {
    if (total >= 80) return 'A'
    if (total >= 70) return 'B'
    if (total >= 60) return 'C'
    if (total >= 50) return 'D'
    return 'F'
}

/**
 * Grade range interface
 */
export interface GradeRange {
    grade: string
    minScore: number
    maxScore: number
    remark: string
}

/**
 * Calculate grade from total score using a grading scale
 */
export function calculateGrade(total: number, gradeRanges: GradeRange[]): string {
    // Find the matching grade range
    const range = gradeRanges.find(
        (r) => total >= r.minScore && total <= r.maxScore
    )

    return range?.grade ?? calculateGradeDefault(total)
}

/**
 * Get grade remark from total score using a grading scale
 */
export function getGradeRemark(total: number, gradeRanges: GradeRange[]): string {
    const range = gradeRanges.find(
        (r) => total >= r.minScore && total <= r.maxScore
    )

    return range?.remark ?? 'Needs Improvement'
}

// ==================== Position Calculations ====================

export interface ScoreWithStudent {
    studentId: string
    total: number
}

export interface StudentPosition {
    studentId: string
    position: number
    totalStudents: number
}

/**
 * Calculate positions for students based on their scores
 * Handles ties by giving the same position
 */
export function calculatePositions(scores: ScoreWithStudent[]): StudentPosition[] {
    // Sort by total descending
    const sorted = [...scores].sort((a, b) => b.total - a.total)

    const positions: StudentPosition[] = []
    let currentPosition = 1
    let previousTotal: number | null = null

    for (let i = 0; i < sorted.length; i++) {
        const score = sorted[i]

        if (previousTotal !== null && score.total < previousTotal) {
            // Different score, update position
            currentPosition = i + 1
        }

        positions.push({
            studentId: score.studentId,
            position: currentPosition,
            totalStudents: sorted.length,
        })

        previousTotal = score.total
    }

    return positions
}

/**
 * Get ordinal suffix for position (1st, 2nd, 3rd, etc.)
 */
export function getOrdinalSuffix(position: number): string {
    const suffixes = ['th', 'st', 'nd', 'rd']
    const remainder = position % 100

    if (remainder >= 11 && remainder <= 13) {
        return `${position}th`
    }

    const suffix = suffixes[remainder % 10] ?? 'th'
    return `${position}${suffix}`
}

// ==================== Average Calculations ====================

/**
 * Calculate average score from an array of scores
 */
export function calculateAverage(scores: number[]): number {
    if (scores.length === 0) return 0
    const sum = scores.reduce((acc, score) => acc + score, 0)
    return Math.round((sum / scores.length) * 100) / 100
}

// ==================== Validation ====================

/**
 * Validate CA score (0-20)
 */
export function validateCAScore(score: number): boolean {
    return score >= 0 && score <= 20
}

/**
 * Validate exam score (0-40)
 */
export function validateExamScore(score: number): boolean {
    return score >= 0 && score <= 40
}

/**
 * Validate total score (0-100)
 */
export function validateTotalScore(score: number): boolean {
    return score >= 0 && score <= 100
}

// ==================== Database Helpers ====================

/**
 * Get grading scale for a class
 * @deprecated Use Convex query api.gradingScales.getDefault instead
 */
export async function getGradingScaleForClass(_className: string): Promise<GradeRange[]> {
    // Return default grading scale (no database needed)
    return [
        { grade: 'A', minScore: 80, maxScore: 100, remark: 'Excellent' },
        { grade: 'B', minScore: 70, maxScore: 79, remark: 'Very Good' },
        { grade: 'C', minScore: 60, maxScore: 69, remark: 'Good' },
        { grade: 'D', minScore: 50, maxScore: 59, remark: 'Pass' },
        { grade: 'F', minScore: 0, maxScore: 49, remark: 'Fail' },
    ]
}

/**
 * Calculate and return grade for a score using class-specific grading scale
 * @deprecated Use Convex queries instead
 */
export async function calculateGradeForClass(total: number, className: string): Promise<string> {
    const gradeRanges = await getGradingScaleForClass(className)
    return calculateGrade(total, gradeRanges)
}

// ==================== Score Statistics ====================

export interface ScoreStatistics {
    highest: number
    lowest: number
    average: number
    total: number
    count: number
}

/**
 * Calculate statistics for a set of scores
 */
export function calculateScoreStatistics(scores: number[]): ScoreStatistics {
    if (scores.length === 0) {
        return { highest: 0, lowest: 0, average: 0, total: 0, count: 0 }
    }

    const sorted = [...scores].sort((a, b) => a - b)
    const total = scores.reduce((acc, score) => acc + score, 0)

    return {
        highest: sorted[sorted.length - 1] ?? 0,
        lowest: sorted[0] ?? 0,
        average: Math.round((total / scores.length) * 100) / 100,
        total,
        count: scores.length,
    }
}

// ==================== Term Result Aggregation ====================

export interface SubjectScoreForAggregation {
    subjectId: string
    total: number
    grade: string
}

/**
 * Calculate aggregated term result from subject scores
 */
export function aggregateTermResult(subjectScores: SubjectScoreForAggregation[]): {
    totalScore: number
    averageScore: number
} {
    if (subjectScores.length === 0) {
        return { totalScore: 0, averageScore: 0 }
    }

    const totalScore = subjectScores.reduce((acc, s) => acc + s.total, 0)
    const averageScore = Math.round((totalScore / subjectScores.length) * 100) / 100

    return { totalScore, averageScore }
}
