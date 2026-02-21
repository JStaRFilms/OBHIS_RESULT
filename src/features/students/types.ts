import { z } from 'zod'
export enum Gender {
    MALE = "MALE",
    FEMALE = "FEMALE"
}

export enum House {
    YELLOW = "YELLOW",
    BLUE = "BLUE",
    RED = "RED",
    GREEN = "GREEN",
    PURPLE = "PURPLE"
}

export enum ParentRelationship {
    FATHER = "FATHER",
    MOTHER = "MOTHER",
    GUARDIAN = "GUARDIAN",
    OTHER = "OTHER"
}

// Enums as Zod schemas for validation
export const GenderSchema = z.nativeEnum(Gender)
export const HouseSchema = z.nativeEnum(House)
export const ParentRelationshipSchema = z.nativeEnum(ParentRelationship)

// Student creation schema
export const CreateStudentSchema = z.object({
    firstName: z.string().min(1, 'First name is required').max(100),
    lastName: z.string().min(1, 'Last name is required').max(100),
    middleName: z.string().max(100).optional(),
    dateOfBirth: z.string().transform((val) => new Date(val)),
    gender: GenderSchema,
    currentClass: z.string().min(1, 'Class is required'),
    house: HouseSchema,
    address: z.string().max(500).optional(),
    bloodGroup: z.string().max(10).optional(),
    medicalConditions: z.string().max(1000).optional(),
    admissionSession: z.string().min(1, 'Admission session is required'),
    // Guardian info for initial creation
    guardian: z.object({
        name: z.string().min(1, 'Guardian name is required').max(200),
        phone: z.string().min(1, 'Phone number is required').max(20),
        email: z.string().email('Invalid email').optional().or(z.literal('')),
        relationship: ParentRelationshipSchema,
        isPrimary: z.boolean().default(true),
    }).optional(),
})

export type CreateStudentInput = z.infer<typeof CreateStudentSchema>

// Student update schema
export const UpdateStudentSchema = z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    middleName: z.string().max(100).optional().nullable(),
    dateOfBirth: z.string().transform((val) => new Date(val)).optional(),
    gender: GenderSchema.optional(),
    currentClass: z.string().min(1).optional(),
    house: HouseSchema.optional(),
    address: z.string().max(500).optional().nullable(),
    bloodGroup: z.string().max(10).optional().nullable(),
    medicalConditions: z.string().max(1000).optional().nullable(),
    isActive: z.boolean().optional(),
})

export type UpdateStudentInput = z.infer<typeof UpdateStudentSchema>

// Parent creation schema
export const CreateParentSchema = z.object({
    name: z.string().min(1, 'Name is required').max(200),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    phone: z.string().max(20).optional(),
    address: z.string().max(500).optional(),
})

export type CreateParentInput = z.infer<typeof CreateParentSchema>

// Student-Parent linking schema
export const LinkParentSchema = z.object({
    parentId: z.string().optional(), // If linking existing parent
    parent: CreateParentSchema.optional(), // If creating new parent
    relationship: ParentRelationshipSchema,
    isPrimary: z.boolean().default(false),
})

export type LinkParentInput = z.infer<typeof LinkParentSchema>

// Search/filter schema
export const StudentSearchSchema = z.object({
    query: z.string().optional(),
    class: z.string().optional(),
    house: HouseSchema.optional(),
    status: z.enum(['active', 'inactive', 'all']).optional(),
    page: z.number().int().positive().default(1),
    limit: z.number().int().positive().max(100).default(20),
})

export type StudentSearchParams = z.infer<typeof StudentSearchSchema>

// Response types
export interface StudentListItem {
    id: string
    regNo: string
    firstName: string
    lastName: string
    middleName: string | null
    dateOfBirth: Date
    gender: Gender
    currentClass: string
    house: House
    isActive: boolean
    primaryParent: {
        name: string
        phone: string | null
    } | null
    createdAt: Date
}

export interface StudentDetail extends StudentListItem {
    address: string | null
    bloodGroup: string | null
    medicalConditions: string | null
    admissionSession: string
    parents: Array<{
        id: string | undefined
        relationship: string
        isPrimary: boolean
        phone?: string
        address?: string
        name?: string
        email?: string
    }>
}

// Class options for dropdowns
export const CLASS_OPTIONS = [
    { label: 'JSS 1 Gold', value: 'JSS 1 Gold', group: 'Junior Secondary' },
    { label: 'JSS 1 Silver', value: 'JSS 1 Silver', group: 'Junior Secondary' },
    { label: 'JSS 2 Gold', value: 'JSS 2 Gold', group: 'Junior Secondary' },
    { label: 'JSS 2 Silver', value: 'JSS 2 Silver', group: 'Junior Secondary' },
    { label: 'JSS 3 Gold', value: 'JSS 3 Gold', group: 'Junior Secondary' },
    { label: 'JSS 3 Silver', value: 'JSS 3 Silver', group: 'Junior Secondary' },
    { label: 'SSS 1 Science', value: 'SSS 1 Science', group: 'Senior Secondary' },
    { label: 'SSS 1 Art', value: 'SSS 1 Art', group: 'Senior Secondary' },
    { label: 'SSS 2 Science', value: 'SSS 2 Science', group: 'Senior Secondary' },
    { label: 'SSS 2 Art', value: 'SSS 2 Art', group: 'Senior Secondary' },
    { label: 'SSS 3 Science', value: 'SSS 3 Science', group: 'Senior Secondary' },
    { label: 'SSS 3 Art', value: 'SSS 3 Art', group: 'Senior Secondary' },
] as const

export const HOUSE_OPTIONS = [
    { label: 'Yellow', value: House.YELLOW },
    { label: 'Blue', value: House.BLUE },
    { label: 'Red', value: House.RED },
    { label: 'Green', value: House.GREEN },
    { label: 'Purple', value: House.PURPLE },
] as const

export const RELATIONSHIP_OPTIONS = [
    { label: 'Father', value: ParentRelationship.FATHER },
    { label: 'Mother', value: ParentRelationship.MOTHER },
    { label: 'Guardian', value: ParentRelationship.GUARDIAN },
    { label: 'Other', value: ParentRelationship.OTHER },
] as const

// Session options (current year and past years)
export function getSessionOptions(): string[] {
    const currentYear = new Date().getFullYear()
    const sessions: string[] = []
    for (let i = 0; i < 5; i++) {
        const year = currentYear - i
        sessions.push(`${year}/${year + 1}`)
    }
    return sessions
}
