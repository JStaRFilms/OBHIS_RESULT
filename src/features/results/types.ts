// Result Entry Types and Zod Schemas
// Updated for Convex: Uses base62 IDs (not UUIDs) and Unix timestamps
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

export const SubjectScoreStatusSchema = z.enum(['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'])
export type SubjectScoreStatus = z.infer<typeof SubjectScoreStatusSchema>

export const TermResultStatusSchema = z.enum(['INCOMPLETE', 'COMPLETE', 'PUBLISHED'])
export type TermResultStatus = z.infer<typeof TermResultStatusSchema>

// ==================== Score Schemas ====================

export const ScoreInputSchema = z.object({
    studentId: z.string(), // Convex base62 ID (e.g., "jh7...")
    ca1: z.number().int().min(0).max(20).default(0),
    ca2: z.number().int().min(0).max(20).default(0),
    ca3: z.number().int().min(0).max(20).default(0),
    exam: z.number().int().min(0).max(40).default(0),
})

export type ScoreInput = z.infer<typeof ScoreInputSchema>

export const SubjectScoreSchema = z.object({
    id: z.string(), // Convex base62 ID
    studentId: z.string(), // Convex base62 ID
    termId: z.string(), // Convex base62 ID
    subjectId: z.string(), // Convex base62 ID
    ca1: z.number().int().min(0).max(20),
    ca2: z.number().int().min(0).max(20),
    ca3: z.number().int().min(0).max(20),
    exam: z.number().int().min(0).max(40),
    total: z.number().int().min(0).max(100),
    grade: z.string(),
    status: SubjectScoreStatusSchema,
    enteredById: z.string(),
    submittedAt: NullableTimestampSchema,
    approvedById: z.string().nullable(),
    approvedAt: NullableTimestampSchema,
    rejectedById: z.string().nullable(),
    rejectedAt: NullableTimestampSchema,
    rejectionReason: z.string().nullable(),
})

export type SubjectScore = z.infer<typeof SubjectScoreSchema>

// ==================== Bulk Score Operations ====================

export const BulkScoreSaveSchema = z.object({
    termId: z.string(), // Convex base62 ID
    subjectId: z.string(), // Convex base62 ID
    classId: z.string(), // Class name (e.g., "JSS 1 Gold")
    action: z.enum(['draft', 'submit']),
    scores: z.array(ScoreInputSchema),
})

export type BulkScoreSave = z.infer<typeof BulkScoreSaveSchema>

// ==================== Psychomotor Skills ====================

export const PsychomotorRatingSchema = z.enum(['A', 'B', 'C', 'D', 'E'])
export type PsychomotorRating = z.infer<typeof PsychomotorRatingSchema>

export const PsychomotorSkillsSchema = z.object({
    handwriting: PsychomotorRatingSchema.optional(),
    creativeActivities: PsychomotorRatingSchema.optional(),
    physicalActivity: PsychomotorRatingSchema.optional(),
    music: PsychomotorRatingSchema.optional(),
})

export type PsychomotorSkills = z.infer<typeof PsychomotorSkillsSchema>

export const PSYCHOMOTOR_SKILLS = [
    { key: 'handwriting', label: 'Handwriting' },
    { key: 'creativeActivities', label: 'Creative Activities' },
    { key: 'physicalActivity', label: 'Physical Activity' },
    { key: 'music', label: 'Music' },
] as const

// ==================== Affective Domain ====================

export const AffectiveRatingSchema = z.number().int().min(1).max(5)
export type AffectiveRating = z.infer<typeof AffectiveRatingSchema>

export const AffectiveDomainSchema = z.object({
    punctuality: AffectiveRatingSchema.optional(),
    attentiveness: AffectiveRatingSchema.optional(),
    honesty: AffectiveRatingSchema.optional(),
    obedience: AffectiveRatingSchema.optional(),
    cooperation: AffectiveRatingSchema.optional(),
    selfControl: AffectiveRatingSchema.optional(),
    neatness: AffectiveRatingSchema.optional(),
    leadership: AffectiveRatingSchema.optional(),
    responsibility: AffectiveRatingSchema.optional(),
})

export type AffectiveDomain = z.infer<typeof AffectiveDomainSchema>

export const AFFECTIVE_TRAITS = [
    { key: 'punctuality', label: 'Punctuality' },
    { key: 'attentiveness', label: 'Attentiveness' },
    { key: 'honesty', label: 'Honesty' },
    { key: 'obedience', label: 'Obedience' },
    { key: 'cooperation', label: 'Cooperation' },
    { key: 'selfControl', label: 'Self-Control' },
    { key: 'neatness', label: 'Neatness' },
    { key: 'leadership', label: 'Leadership' },
    { key: 'responsibility', label: 'Responsibility' },
] as const

// ==================== Term Result ====================

export const TermResultSchema = z.object({
    id: z.string(), // Convex base62 ID
    studentId: z.string(), // Convex base62 ID
    termId: z.string(), // Convex base62 ID
    totalScore: z.number().int(),
    averageScore: z.number(),
    position: z.number().int().nullable(),
    totalStudents: z.number().int().nullable(),
    status: TermResultStatusSchema,
    psychomotor: PsychomotorSkillsSchema.nullable(),
    affectiveDomain: AffectiveDomainSchema.nullable(),
    teacherComment: z.string().max(500).nullable(),
    headTeacherComment: z.string().nullable(),
    daysPresent: z.number().int().nullable(),
    daysAbsent: z.number().int().nullable(),
    timesPresent: z.number().int().nullable(),
    timesSchoolOpened: z.number().int().nullable(),
})

export type TermResult = z.infer<typeof TermResultSchema>

// ==================== Teacher Comment ====================

export const TeacherCommentInputSchema = z.object({
    studentId: z.string(), // Convex base62 ID
    termId: z.string(), // Convex base62 ID
    comment: z.string().max(500),
})

export type TeacherCommentInput = z.infer<typeof TeacherCommentInputSchema>

// ==================== Score Entry Context ====================

export const ScoreEntryContextSchema = z.object({
    sessionId: z.string(), // Convex base62 ID
    termId: z.string(), // Convex base62 ID
    subjectId: z.string(), // Convex base62 ID
    classId: z.string(),
})

export type ScoreEntryContext = z.infer<typeof ScoreEntryContextSchema>

// ==================== Student Score Row (for UI) ====================
// Matches the response from getStudentsWithResultsForClass and getByClassTermSubject

export const StudentScoreRowSchema = z.object({
    studentId: z.string(), // Convex base62 ID
    regNo: z.string(),
    firstName: z.string(),
    lastName: z.string(),
    middleName: z.string().nullable(),
    currentClass: z.string(),
    scoreId: z.string().nullable(), // Convex base62 ID, nullable if no score exists
    ca1: z.number().default(0),
    ca2: z.number().default(0),
    ca3: z.number().default(0),
    exam: z.number().default(0),
    total: z.number().default(0),
    grade: z.string().nullable(),
    status: SubjectScoreStatusSchema.nullable(),
})

export type StudentScoreRow = z.infer<typeof StudentScoreRowSchema>

// ==================== Teacher Assignment ====================

export const TeacherAssignmentSchema = z.object({
    subjectId: z.string(), // Convex base62 ID
    subjectName: z.string(),
    subjectCode: z.string(),
    classes: z.array(z.string()),
})

export type TeacherAssignment = z.infer<typeof TeacherAssignmentSchema>

// ==================== API Response Types ====================

export const ScoreListResponseSchema = z.object({
    context: ScoreEntryContextSchema,
    students: z.array(StudentScoreRowSchema),
    subject: z.object({
        id: z.string(), // Convex base62 ID
        name: z.string(),
        code: z.string(),
        ca1MaxScore: z.number(),
        ca2MaxScore: z.number(),
        ca3MaxScore: z.number(),
        examMaxScore: z.number(),
    }),
    term: z.object({
        id: z.string(), // Convex base62 ID
        name: z.string(),
        sessionId: z.string(), // Convex base62 ID
        sessionName: z.string(),
    }),
})

export type ScoreListResponse = z.infer<typeof ScoreListResponseSchema>

export const BulkScoreResponseSchema = z.object({
    success: z.boolean(),
    saved: z.number(),
    submitted: z.number(),
    errors: z.array(z.object({
        studentId: z.string(),
        error: z.string(),
    })).optional(),
})

export type BulkScoreResponse = z.infer<typeof BulkScoreResponseSchema>
