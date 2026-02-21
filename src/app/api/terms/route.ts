import { NextResponse } from 'next/server'
import { termService } from '@/features/academic/term.service'
import { CreateTermSchema } from '@/features/academic/types'

/**
 * GET /api/terms
 * Get all terms (optionally filtered by session)
 */
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const sessionId = searchParams.get('sessionId')

        if (sessionId) {
            const terms = await termService.findBySession(sessionId)
            return NextResponse.json(terms)
        }

        // Return current term if no session specified
        const currentTerm = await termService.findCurrent()
        return NextResponse.json(currentTerm ? [currentTerm] : [])
    } catch (error) {
        console.error('Error fetching terms:', error)
        return NextResponse.json(
            { error: 'Failed to fetch terms' },
            { status: 500 }
        )
    }
}

/**
 * POST /api/terms
 * Create a new term
 */
export async function POST(request: Request) {
    try {
        const body = await request.json()

        // Validate input
        const validationResult = CreateTermSchema.safeParse(body)
        if (!validationResult.success) {
            return NextResponse.json(
                { error: 'Validation failed', details: validationResult.error.issues },
                { status: 400 }
            )
        }

        const term = await termService.create(validationResult.data)
        return NextResponse.json(term, { status: 201 })
    } catch (error) {
        console.error('Error creating term:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to create term' },
            { status: 500 }
        )
    }
}
