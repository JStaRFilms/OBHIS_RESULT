import { NextResponse } from 'next/server'
import { sessionService } from '@/features/academic/session.service'
import { CreateAcademicSessionSchema } from '@/features/academic/types'

/**
 * GET /api/sessions
 * Get all academic sessions
 */
export async function GET() {
    try {
        const sessions = await sessionService.findAll()
        return NextResponse.json(sessions)
    } catch (error) {
        console.error('Error fetching sessions:', error)
        return NextResponse.json(
            { error: 'Failed to fetch sessions' },
            { status: 500 }
        )
    }
}

/**
 * POST /api/sessions
 * Create a new academic session
 */
export async function POST(request: Request) {
    try {
        const body = await request.json()

        // Validate input
        const validationResult = CreateAcademicSessionSchema.safeParse(body)
        if (!validationResult.success) {
            return NextResponse.json(
                { error: 'Validation failed', details: validationResult.error.issues },
                { status: 400 }
            )
        }

        const session = await sessionService.create(validationResult.data)
        return NextResponse.json(session, { status: 201 })
    } catch (error) {
        console.error('Error creating session:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to create session' },
            { status: 500 }
        )
    }
}
