/**
 * Registration Number Utilities
 * Migrated from Prisma to Convex
 * 
 * NOTE: This file is deprecated. Registration number generation
 * is now handled by Convex functions in convex/students.ts
 */

/**
 * Generates a unique registration number for a new student.
 * Format: OBHS/YYYY/NN
 * Example: OBHS/2021/01, OBHS/2021/02, etc.
 * 
 * @deprecated Use Convex mutation api.students.create instead - it handles regNo generation
 * @param admissionSession - The admission session (e.g., "2021/2022")
 * @returns The generated registration number
 */
export async function generateRegNo(_admissionSession: string): Promise<string> {
    throw new Error('Registration number generation is now handled by Convex. Use api.students.create mutation.')
}

/**
 * Helper function to generate regNo with a specific starting serial
 * @deprecated Use Convex instead
 */
async function generateRegNoWithOffset(_admissionSession: string, _startSerial: number): Promise<string> {
    throw new Error('Registration number generation is now handled by Convex.')
}

/**
 * Validates a registration number format
 */
export function isValidRegNo(regNo: string): boolean {
    const pattern = /^OBHS\/\d{4}\/\d{2}$/
    return pattern.test(regNo)
}

/**
 * Extracts the year from a registration number
 */
export function extractYearFromRegNo(regNo: string): string | null {
    const match = regNo.match(/^OBHS\/(\d{4})\/\d{2}$/)
    return match ? match[1] : null
}
