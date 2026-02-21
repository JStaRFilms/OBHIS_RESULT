/**
 * Student Service
 * Migrated from Prisma to Convex
 * 
 * NOTE: This service file is deprecated. All student operations
 * are now handled by Convex functions in convex/students.ts
 * 
 * Use the following Convex functions instead:
 * - api.students.getAll - Get all students
 * - api.students.getById - Get student by ID
 * - api.students.getByRegNo - Get student by registration number
 * - api.students.create - Create a new student
 * - api.students.update - Update a student
 * - api.students.remove - Delete (soft) a student
 * - api.students.getByClass - Get students by class
 * - api.students.getWithParents - Get student with parents
 * - api.students.getClasses - Get all unique classes
 * - api.students.search - Search students
 */

import type {
    CreateStudentInput,
    UpdateStudentInput,
    StudentSearchParams,
    StudentListItem,
    StudentDetail,
    LinkParentInput
} from './types'

// Placeholder functions - functionality moved to Convex
export const studentService = {
    /**
     * Create a new student with optional guardian info
     * @deprecated Use Convex mutation api.students.create instead
     */
    async create(_data: CreateStudentInput) {
        throw new Error('Student creation is now handled by Convex. Use api.students.create mutation.')
    },

    /**
     * Get student by ID with full details
     * @deprecated Use Convex query api.students.getById instead
     */
    async getById(_id: string): Promise<StudentDetail | null> {
        throw new Error('Student retrieval is now handled by Convex. Use api.students.getById query.')
    },

    /**
     * Get student by registration number
     * @deprecated Use Convex query api.students.getByRegNo instead
     */
    async getByRegNo(_regNo: string) {
        throw new Error('Student retrieval is now handled by Convex. Use api.students.getByRegNo query.')
    },

    /**
     * List students with search and filtering
     * @deprecated Use Convex query api.students.getAll instead
     */
    async list(_params: StudentSearchParams) {
        throw new Error('Student listing is now handled by Convex. Use api.students.getAll query.')
    },

    /**
     * Update student
     * @deprecated Use Convex mutation api.students.update instead
     */
    async update(_id: string, _data: UpdateStudentInput) {
        throw new Error('Student update is now handled by Convex. Use api.students.update mutation.')
    },

    /**
     * Delete student (soft delete by setting isActive to false)
     * @deprecated Use Convex mutation api.students.remove instead
     */
    async delete(_id: string) {
        throw new Error('Student deletion is now handled by Convex. Use api.students.remove mutation.')
    },

    /**
     * Hard delete student (permanent removal)
     * @deprecated Use Convex mutation instead
     */
    async hardDelete(_id: string) {
        throw new Error('Student deletion is now handled by Convex. Use Convex mutations.')
    },

    /**
     * Link a parent to a student
     * @deprecated Use Convex mutations instead
     */
    async linkParent(_studentId: string, _data: LinkParentInput) {
        throw new Error('Parent linking is now handled by Convex.')
    },

    /**
     * Unlink a parent from a student
     * @deprecated Use Convex mutations instead
     */
    async unlinkParent(_studentId: string, _parentId: string) {
        throw new Error('Parent unlinking is now handled by Convex.')
    },

    /**
     * Set primary parent for a student
     * @deprecated Use Convex mutations instead
     */
    async setPrimaryParent(_studentId: string, _parentId: string) {
        throw new Error('Setting primary parent is now handled by Convex.')
    },

    /**
     * Get distinct classes for filter dropdown
     * @deprecated Use Convex query api.students.getClasses instead
     */
    async getClasses(): Promise<string[]> {
        throw new Error('Getting classes is now handled by Convex. Use api.students.getClasses query.')
    },

    /**
     * Get student statistics
     * @deprecated Use Convex queries instead
     */
    async getStats() {
        throw new Error('Getting student stats is now handled by Convex.')
    },
}
