import { NextRequest, NextResponse } from 'next/server'
import { studentService } from '@/features/students/student.service'
import { LinkParentSchema } from '@/features/students/types'
import { ZodError } from 'zod'

interface RouteParams {
    params: Promise<{ id: string }>
}

/**
 * GET /api/students/[id]/parents
 * Get all parents linked to a student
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

        return NextResponse.json(student.parents)
    } catch (error) {
        console.error('Error getting student parents:', error)
        return NextResponse.json(
            { error: 'Failed to get student parents' },
            { status: 500 }
        )
    }
}

/**
 * POST /api/students/[id]/parents
 * Link a parent to a student
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params
        const body = await request.json()

        // Validate input
        const validatedData = LinkParentSchema.parse(body)

        // Check if student exists
        const existing = await studentService.getById(id)
        if (!existing) {
            return NextResponse.json(
                { error: 'Student not found' },
                { status: 404 }
            )
        }

        // Link parent
        const link = await studentService.linkParent(id, validatedData)

        return NextResponse.json(link, { status: 201 })
    } catch (error) {
        console.error('Error linking parent:', error)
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
            { error: 'Failed to link parent' },
            { status: 500 }
        )
    }
}

/**
 * DELETE /api/students/[id]/parents
 * Unlink a parent from a student
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params
        const { searchParams } = new URL(request.url)
        const parentId = searchParams.get('parentId')

        if (!parentId) {
            return NextResponse.json(
                { error: 'Parent ID is required' },
                { status: 400 }
            )
        }

        // Unlink parent
        await studentService.unlinkParent(id, parentId)

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error unlinking parent:', error)
        return NextResponse.json(
            { error: 'Failed to unlink parent' },
            { status: 500 }
        )
    }
}

/**
 * PUT /api/students/[id]/parents
 * Set primary parent for a student
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params
        const { searchParams } = new URL(request.url)
        const parentId = searchParams.get('parentId')

        if (!parentId) {
            return NextResponse.json(
                { error: 'Parent ID is required' },
                { status: 400 }
            )
        }

        // Set primary parent
        const link = await studentService.setPrimaryParent(id, parentId)

        return NextResponse.json(link)
    } catch (error) {
        console.error('Error setting primary parent:', error)
        return NextResponse.json(
            { error: 'Failed to set primary parent' },
            { status: 500 }
        )
    }
}
