// Position Calculation Algorithm
// Handles tie-breaking correctly: same position, next skipped

/**
 * Student score data for position calculation
 */
export interface StudentScoreForPosition {
    studentId: string
    averageScore: number
    position?: number | null
}

/**
 * Student with calculated position
 */
export interface StudentWithPosition extends StudentScoreForPosition {
    position: number
}

/**
 * Calculate positions for students based on average scores
 * 
 * Tie handling:
 * - Student A: 95% -> Position 1
 * - Student B: 95% -> Position 1 (tie)
 * - Student C: 90% -> Position 3 (skipped 2)
 * - Student D: 85% -> Position 4
 * 
 * @param students - Array of students with average scores
 * @returns Array of students with calculated positions
 */
export function calculatePositions(
    students: StudentScoreForPosition[]
): StudentWithPosition[] {
    if (students.length === 0) {
        return []
    }

    // Sort by average score descending
    const sorted = [...students].sort((a, b) => b.averageScore - a.averageScore)

    // Calculate positions with tie handling
    const result: StudentWithPosition[] = []
    let currentPosition = 1
    let skipCount = 0

    for (let i = 0; i < sorted.length; i++) {
        const student = sorted[i]

        // Check if this student has the same score as the previous one
        if (i > 0 && sorted[i - 1].averageScore === student.averageScore) {
            // Same position as previous (tie)
            result.push({
                ...student,
                position: currentPosition,
            })
            skipCount++
        } else {
            // New position (account for skipped positions from ties)
            currentPosition = i + 1
            result.push({
                ...student,
                position: currentPosition,
            })
        }
    }

    return result
}

/**
 * Calculate positions for a class and return as a map
 * 
 * @param students - Array of students with average scores
 * @returns Map of studentId to position
 */
export function calculatePositionMap(
    students: StudentScoreForPosition[]
): Map<string, number> {
    const positions = calculatePositions(students)
    const map = new Map<string, number>()

    for (const student of positions) {
        map.set(student.studentId, student.position)
    }

    return map
}

/**
 * Get position statistics for a class
 */
export interface PositionStats {
    totalStudents: number
    averageScore: number
    highestScore: number
    lowestScore: number
    positionDistribution: Record<number, number> // position -> count
}

/**
 * Calculate position statistics for a class
 */
export function calculatePositionStats(
    students: StudentScoreForPosition[]
): PositionStats {
    if (students.length === 0) {
        return {
            totalStudents: 0,
            averageScore: 0,
            highestScore: 0,
            lowestScore: 0,
            positionDistribution: {},
        }
    }

    const scores = students.map(s => s.averageScore)
    const totalScore = scores.reduce((sum, score) => sum + score, 0)

    const positions = calculatePositions(students)
    const positionDistribution: Record<number, number> = {}

    for (const student of positions) {
        positionDistribution[student.position] = (positionDistribution[student.position] || 0) + 1
    }

    return {
        totalStudents: students.length,
        averageScore: totalScore / students.length,
        highestScore: Math.max(...scores),
        lowestScore: Math.min(...scores),
        positionDistribution,
    }
}

/**
 * Format position with ordinal suffix
 * e.g., 1 -> "1st", 2 -> "2nd", 3 -> "3rd", 4 -> "4th"
 */
export function formatPosition(position: number): string {
    const suffixes = ['th', 'st', 'nd', 'rd']
    const remainder = position % 100

    // Handle special cases for 11th, 12th, 13th
    if (remainder >= 11 && remainder <= 13) {
        return `${position}th`
    }

    const suffix = suffixes[remainder % 10] || 'th'
    return `${position}${suffix}`
}

/**
 * Get position out of total
 * e.g., "1st out of 30"
 */
export function formatPositionOutOf(position: number, total: number): string {
    return `${formatPosition(position)} out of ${total}`
}
