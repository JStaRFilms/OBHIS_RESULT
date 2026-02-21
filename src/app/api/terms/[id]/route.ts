import { NextResponse } from 'next/server'
import { termService } from '@/features/academic/term.service'
import { UpdateTermSchema } from '@/features/academic/types'

interface RouteParams {
    params: Promise<{ id: string }>
}

/**
 * GET /api/terms/[id]
 * Get a single term
 */
export async function GET(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        const term = await termService.findById(id)

        if (!term) {
            return NextResponse.json({ error: 'Term not found' }, { status: 404 })
        }

        return NextResponse.json(term)
    } catch (error) {
        console.error('Error fetching term:', error)
        return NextResponse.json(
            { error: 'Failed to fetch term' },
            { status: 500 }
        )
    }
}

/**
 * PUT /api/terms/[id]
 * Update a term
 */
export async function PUT(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        const body = await request.json()

        // Validate input
        const validationResult = UpdateTermSchema.safeParse(body)
        if (!validationResult.success) {
            return NextResponse.json(
                { error: 'Validation failed', details: validationResult.error.issues },
                { status: 400 }
            )
        }

        const term = await termService.update(id, validationResult.data)
        return NextResponse.json(term)
    } catch (error) {
        console.error('Error updating term:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to update term' },
            { status: 500 }
        )
    }
}

/**
 * DELETE /api/terms/[id]
 * Delete a term
 */
export async function DELETE(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        await termService.delete(id)
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting term:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to delete term' },
            { status: 500 }
        )
    }
}

/**
 * PATCH /api/terms/[id]
 * Set term as current
 */
export async function PATCH(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params
        const body = await request.json()

        if (body.action === 'setCurrent') {
            const term = await termService.setCurrent(id)
            return NextResponse.json(term)
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    } catch (error) {
        console.error('Error updating term:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to update term' },
            { status: 500 }
        )
    }
}
