import { NextResponse } from 'next/server'
import { subjectService } from '@/features/academic/subject.service'
import { UpdateSubjectSchema } from '@/features/academic/types'

interface RouteParams {
    params: Promise<{ id: string }>
}

/**
 * GET /api/subjects/[id]
 * Get a single subject
 */
export async function GET(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        const subject = await subjectService.findById(id)

        if (!subject) {
            return NextResponse.json({ error: 'Subject not found' }, { status: 404 })
        }

        return NextResponse.json(subject)
    } catch (error) {
        console.error('Error fetching subject:', error)
        return NextResponse.json(
            { error: 'Failed to fetch subject' },
            { status: 500 }
        )
    }
}

/**
 * PUT /api/subjects/[id]
 * Update a subject
 */
export async function PUT(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        const body = await request.json()

        // Validate input
        const validationResult = UpdateSubjectSchema.safeParse(body)
        if (!validationResult.success) {
            return NextResponse.json(
                { error: 'Validation failed', details: validationResult.error.issues },
                { status: 400 }
            )
        }

        const subject = await subjectService.update(id, validationResult.data)
        return NextResponse.json(subject)
    } catch (error) {
        console.error('Error updating subject:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to update subject' },
            { status: 500 }
        )
    }
}

/**
 * DELETE /api/subjects/[id]
 * Delete a subject
 */
export async function DELETE(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        await subjectService.delete(id)
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting subject:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to delete subject' },
            { status: 500 }
        )
    }
}

/**
 * PATCH /api/subjects/[id]
 * Activate or deactivate a subject
 */
export async function PATCH(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        const body = await request.json()

        if (body.action === 'activate') {
            const subject = await subjectService.activate(id)
            return NextResponse.json(subject)
        }

        if (body.action === 'deactivate') {
            const subject = await subjectService.deactivate(id)
            return NextResponse.json(subject)
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    } catch (error) {
        console.error('Error updating subject:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to update subject' },
            { status: 500 }
        )
    }
}
