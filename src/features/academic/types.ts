import { z } from 'zod'

// ==================== Helper Transformers ====================

/**
 * Transform Unix timestamp (number) to Date object.
 * Convex stores dates as Unix timestamps (milliseconds since epoch).
 */
export const TimestampSchema = z.number().transform((val) => new Date(val))

/**
 * Nullable timestamp transformer - handles null values from Convex.
 */
export const NullableTimestampSchema = z.number().nullable().transform((val) => val ? new Date(val) : null)

// ==================== Enums ====================

// Term Name enum
export const TermNameSchema = z.enum(['FIRST', 'SECOND', 'THIRD'])
export type TermName = z.infer<typeof TermNameSchema>

// Subject Category enum
export const SubjectCategorySchema = z.enum(['CORE', 'ELECTIVE', 'VOCATIONAL', 'SPECIAL'])
export type SubjectCategory = z.infer<typeof SubjectCategorySchema>

// ==================== Academic Session Schemas ====================

export const CreateAcademicSessionSchema = z.object({
    name: z.string().min(1, 'Session name is required').max(50, 'Session name too long'),
    startDate: z.number(), // Unix timestamp
    endDate: z.number(), // Unix timestamp
    isCurrent: z.boolean().optional().default(false),
})

export const UpdateAcademicSessionSchema = z.object({
    name: z.string().min(1).max(50).optional(),
    startDate: z.number().optional(), // Unix timestamp
    endDate: z.number().optional(), // Unix timestamp
    isCurrent: z.boolean().optional(),
})

/**
 * Response schema for AcademicSession from Convex backend.
 * Dates are returned as Unix timestamps and transformed to Date objects.
 */
export const AcademicSessionResponseSchema = z.object({
    id: z.string(), // Convex base62 ID
    name: z.string(),
    startDate: TimestampSchema,
    endDate: TimestampSchema,
    isCurrent: z.boolean(),
    terms: z.array(z.object({
        id: z.string(), // Convex base62 ID
        name: z.nativeEnum({ FIRST: 'FIRST', SECOND: 'SECOND', THIRD: 'THIRD' } as const),
        isCurrent: z.boolean(),
    })).optional(),
})

export type CreateAcademicSessionInput = z.infer<typeof CreateAcademicSessionSchema>
export type UpdateAcademicSessionInput = z.infer<typeof UpdateAcademicSessionSchema>
export type AcademicSessionResponse = z.infer<typeof AcademicSessionResponseSchema>

// ==================== Term Schemas ====================

export const CreateTermSchema = z.object({
    sessionId: z.string(), // Convex base62 ID
    name: TermNameSchema,
    startDate: z.number(), // Unix timestamp
    endDate: z.number(), // Unix timestamp
    nextTermBegins: z.number().optional().nullable(), // Unix timestamp
    isCurrent: z.boolean().optional().default(false),
})

export const UpdateTermSchema = z.object({
    name: TermNameSchema.optional(),
    startDate: z.number().optional(), // Unix timestamp
    endDate: z.number().optional(), // Unix timestamp
    nextTermBegins: z.number().optional().nullable(), // Unix timestamp
    isCurrent: z.boolean().optional(),
})

/**
 * Response schema for Term from Convex backend.
 * Dates are returned as Unix timestamps and transformed to Date objects.
 */
export const TermResponseSchema = z.object({
    id: z.string(), // Convex base62 ID
    sessionId: z.string(), // Convex base62 ID
    name: TermNameSchema,
    startDate: TimestampSchema,
    endDate: TimestampSchema,
    nextTermBegins: NullableTimestampSchema,
    isCurrent: z.boolean(),
    session: z.object({
        id: z.string(), // Convex base62 ID
        name: z.string(),
    }).optional(),
})

export type CreateTermInput = z.infer<typeof CreateTermSchema>
export type UpdateTermInput = z.infer<typeof UpdateTermSchema>
export type TermResponse = z.infer<typeof TermResponseSchema>

// ==================== Subject Schemas ====================

export const CreateSubjectSchema = z.object({
    name: z.string().min(1, 'Subject name is required').max(100, 'Subject name too long'),
    code: z.string().min(1, 'Subject code is required').max(10, 'Subject code too long'),
    category: SubjectCategorySchema,
    ca1MaxScore: z.number().int().min(0).max(100).optional().default(20),
    ca2MaxScore: z.number().int().min(0).max(100).optional().default(20),
    ca3MaxScore: z.number().int().min(0).max(100).optional().default(20),
    examMaxScore: z.number().int().min(0).max(100).optional().default(40),
    isActive: z.boolean().optional().default(true),
})

export const UpdateSubjectSchema = z.object({
    name: z.string().min(1).max(100).optional(),
    code: z.string().min(1).max(10).optional(),
    category: SubjectCategorySchema.optional(),
    ca1MaxScore: z.number().int().min(0).max(100).optional(),
    ca2MaxScore: z.number().int().min(0).max(100).optional(),
    ca3MaxScore: z.number().int().min(0).max(100).optional(),
    examMaxScore: z.number().int().min(0).max(100).optional(),
    isActive: z.boolean().optional(),
})

/**
 * Response schema for Subject from Convex backend.
 */
export const SubjectResponseSchema = z.object({
    id: z.string(), // Convex base62 ID
    name: z.string(),
    code: z.string(),
    category: SubjectCategorySchema,
    ca1MaxScore: z.number(),
    ca2MaxScore: z.number(),
    ca3MaxScore: z.number(),
    examMaxScore: z.number(),
    isActive: z.boolean(),
})

export type CreateSubjectInput = z.infer<typeof CreateSubjectSchema>
export type UpdateSubjectInput = z.infer<typeof UpdateSubjectSchema>
export type SubjectResponse = z.infer<typeof SubjectResponseSchema>

// ==================== Subject Assignment Schemas ====================

export const CreateSubjectAssignmentSchema = z.object({
    teacherId: z.string(), // Convex base62 ID
    subjectId: z.string(), // Convex base62 ID
    sessionId: z.string(), // Convex base62 ID
    classes: z.array(z.string()).min(1, 'At least one class is required'),
})

export const UpdateSubjectAssignmentSchema = z.object({
    classes: z.array(z.string()).min(1, 'At least one class is required').optional(),
})

/**
 * Response schema for SubjectAssignment from Convex backend.
 */
export const SubjectAssignmentResponseSchema = z.object({
    id: z.string(), // Convex base62 ID
    teacherId: z.string(), // Convex base62 ID
    subjectId: z.string(), // Convex base62 ID
    sessionId: z.string(), // Convex base62 ID
    classes: z.array(z.string()),
    teacher: z.object({
        id: z.string(), // Convex base62 ID
        staffId: z.string(),
        user: z.object({
            name: z.string().nullable(),
        }),
    }).optional(),
    subject: z.object({
        id: z.string(), // Convex base62 ID
        name: z.string(),
        code: z.string(),
    }).optional(),
    session: z.object({
        id: z.string(), // Convex base62 ID
        name: z.string(),
    }).optional(),
})

export type CreateSubjectAssignmentInput = z.infer<typeof CreateSubjectAssignmentSchema>
export type UpdateSubjectAssignmentInput = z.infer<typeof UpdateSubjectAssignmentSchema>
export type SubjectAssignmentResponse = z.infer<typeof SubjectAssignmentResponseSchema>

// ==================== Grading Scale Schemas ====================

export const GradeRangeSchema = z.object({
    grade: z.string().min(1, 'Grade is required').max(5, 'Grade too long'),
    minScore: z.number().int().min(0).max(100),
    maxScore: z.number().int().min(0).max(100),
    remark: z.string().min(1, 'Remark is required').max(50, 'Remark too long'),
})

export const CreateGradingScaleSchema = z.object({
    name: z.string().min(1, 'Scale name is required').max(100, 'Scale name too long'),
    applicableClasses: z.array(z.string()).optional().default([]),
    ranges: z.array(GradeRangeSchema).min(1, 'At least one grade range is required'),
    isDefault: z.boolean().optional().default(false),
})

export const UpdateGradingScaleSchema = z.object({
    name: z.string().min(1).max(100).optional(),
    applicableClasses: z.array(z.string()).optional(),
    ranges: z.array(GradeRangeSchema).min(1).optional(),
    isDefault: z.boolean().optional(),
})

/**
 * Response schema for GradingScale from Convex backend.
 */
export const GradingScaleResponseSchema = z.object({
    id: z.string(), // Convex base62 ID
    name: z.string(),
    applicableClasses: z.array(z.string()),
    ranges: z.array(z.object({
        id: z.string(), // Convex base62 ID
        grade: z.string(),
        minScore: z.number(),
        maxScore: z.number(),
        remark: z.string(),
    })),
    isDefault: z.boolean(),
})

export type CreateGradingScaleInput = z.infer<typeof CreateGradingScaleSchema>
export type UpdateGradingScaleInput = z.infer<typeof UpdateGradingScaleSchema>
export type GradingScaleResponse = z.infer<typeof GradingScaleResponseSchema>
export type GradeRangeInput = z.infer<typeof GradeRangeSchema>

// ==================== Helper Functions ====================

/**
 * Calculate grade from score based on grade ranges.
 */
export function calculateGrade(
    score: number,
    ranges: Array<{ grade: string; minScore: number; maxScore: number; remark: string }>
): { grade: string; remark: string } {
    const range = ranges.find((r) => score >= r.minScore && score <= r.maxScore)
    return range ? { grade: range.grade, remark: range.remark } : { grade: 'F', remark: 'Fail' }
}

// ==================== Default Data ====================

export const DEFAULT_GRADING_RANGES: GradeRangeInput[] = [
    { grade: 'A', minScore: 80, maxScore: 100, remark: 'Excellent' },
    { grade: 'B', minScore: 70, maxScore: 79, remark: 'Very Good' },
    { grade: 'C', minScore: 60, maxScore: 69, remark: 'Good' },
    { grade: 'D', minScore: 50, maxScore: 59, remark: 'Average' },
    { grade: 'F', minScore: 0, maxScore: 49, remark: 'Fail' },
]

export const DEFAULT_SUBJECTS: Array<{
    name: string
    code: string
    category: SubjectCategory
}> = [
        { name: 'Mathematics', code: 'MATH', category: 'CORE' },
        { name: 'English Language', code: 'ENG', category: 'CORE' },
        { name: 'Basic Science & Tech', code: 'BST', category: 'CORE' },
        { name: 'Christian Religious Studies', code: 'CRS', category: 'CORE' },
        { name: 'Pre-Vocational Studies', code: 'PVS', category: 'VOCATIONAL' },
        { name: 'French', code: 'FRE', category: 'ELECTIVE' },
        { name: 'Hand Writing', code: 'HW', category: 'SPECIAL' },
    ]
