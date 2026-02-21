import { NextRequest, NextResponse } from 'next/server'
import { studentService } from '@/features/students/student.service'
import { UpdateStudentSchema } from '@/features/students/types'
import { ZodError } from 'zod'

interface RouteParams {
    params: Promise<{ id: string }>
}

/**
 * GET /api/students/[id]
 * Get a student by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params
        const student = await studentService.getById(id)

        if (!student) {
            return NextResponse.json(
                { error: 'Student not found' },
                { status: 404 }
            )
        }

        return NextResponse.json(student)
    } catch (error) {
        console.error('Error getting student:', error)
        return NextResponse.json(
            { error: 'Failed to get student' },
            { status: 500 }
        )
    }
}

/**
 * PATCH /api/students/[id]
 * Update a student
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params
        const body = await request.json()

        // Validate input
        const validatedData = UpdateStudentSchema.parse(body)

        // Check if student exists
        const existing = await studentService.getById(id)
        if (!existing) {
            return NextResponse.json(
                { error: 'Student not found' },
                { status: 404 }
            )
        }

        // Update student
        const student = await studentService.update(id, validatedData)

        return NextResponse.json(student)
    } catch (error) {
        console.error('Error updating student:', error)
        if (error instanceof ZodError) {
            return NextResponse.json(
                { error: 'Validation failed', details: error.issues },
                { status: 400 }
            )
        }
        if (error instanceof Error) {
            return NextResponse.json(
                { error: error.message },
                { status: 400 }
            )
        }
        return NextResponse.json(
            { error: 'Failed to update student' },
            { status: 500 }
        )
    }
}

/**
 * DELETE /api/students/[id]
 * Delete a student (soft delete)
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params

        // Check if student exists
        const existing = await studentService.getById(id)
        if (!existing) {
            return NextResponse.json(
                { error: 'Student not found' },
                { status: 404 }
            )
        }

        // Soft delete
        await studentService.delete(id)

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting student:', error)
        return NextResponse.json(
            { error: 'Failed to delete student' },
            { status: 500 }
        )
    }
}
