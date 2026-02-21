import { NextResponse } from 'next/server'
import { subjectService } from '@/features/academic/subject.service'
import { CreateSubjectSchema } from '@/features/academic/types'

/**
 * GET /api/subjects
 * Get all subjects
 */
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const includeInactive = searchParams.get('includeInactive') === 'true'
        const category = searchParams.get('category')
        const sessionId = searchParams.get('sessionId')

        if (sessionId) {
            const subjects = await subjectService.findWithAssignmentCount(sessionId)
            return NextResponse.json(subjects)
        }

        if (category) {
            const subjects = await subjectService.findByCategory(category)
            return NextResponse.json(subjects)
        }

        const subjects = await subjectService.findAll(includeInactive)
        return NextResponse.json(subjects)
    } catch (error) {
        console.error('Error fetching subjects:', error)
        return NextResponse.json(
            { error: 'Failed to fetch subjects' },
            { status: 500 }
        )
    }
}

/**
 * POST /api/subjects
 * Create a new subject
 */
export async function POST(request: Request) {
    try {
        const body = await request.json()

        // Validate input
        const validationResult = CreateSubjectSchema.safeParse(body)
        if (!validationResult.success) {
            return NextResponse.json(
                { error: 'Validation failed', details: validationResult.error.issues },
                { status: 400 }
            )
        }

        const subject = await subjectService.create(validationResult.data)
        return NextResponse.json(subject, { status: 201 })
    } catch (error) {
        console.error('Error creating subject:', error)
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(
            { error: 'Failed to create subject' },
            { status: 500 }
        )
    }
}
