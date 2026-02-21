import { NextResponse } from 'next/server'
import { sessionService } from '@/features/academic/session.service'
import { UpdateAcademicSessionSchema } from '@/features/academic/types'

interface RouteParams {
    params: Promise<{ id: string }>
}

/**
 * GET /api/sessions/[id]
 * Get a single academic session
 */
export async function GET(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        const session = await sessionService.findById(id)

        if (!session) {
            return NextResponse.json({ error: 'Session not found' }, { status: 404 })
        }

        return NextResponse.json(session)
    } catch (error) {
        console.error('Error fetching session:', error)
        return NextResponse.json(
            { error: 'Failed to fetch session' },
            { status: 500 }
        )
    }
}

/**
 * PUT /api/sessions/[id]
 * Update an academic session
 */
export async function PUT(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        const body = await request.json()

        // Validate input
        const validationResult = UpdateAcademicSessionSchema.safeParse(body)
        if (!validationResult.success) {
            return NextResponse.json(
                { error: 'Validation failed', details: validationResult.error.issues },
                { status: 400 }
            )
        }

        const session = await sessionService.update(id, validationResult.data)
        return NextResponse.json(session)
    } catch (error) {
        console.error('Error updating session:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to update session' },
            { status: 500 }
        )
    }
}

/**
 * DELETE /api/sessions/[id]
 * Delete an academic session
 */
export async function DELETE(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        await sessionService.delete(id)
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting session:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to delete session' },
            { status: 500 }
        )
    }
}

/**
 * PATCH /api/sessions/[id]
 * Set session as current
 */
export async function PATCH(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        const body = await request.json()

        if (body.action === 'setCurrent') {
            const session = await sessionService.setCurrent(id)
            return NextResponse.json(session)
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    } catch (error) {
        console.error('Error updating session:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to update session' },
            { status: 500 }
        )
    }
}
