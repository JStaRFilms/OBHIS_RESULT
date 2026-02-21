import { NextRequest, NextResponse } from 'next/server'
import { studentService } from '@/features/students/student.service'
import { CreateStudentSchema, StudentSearchSchema } from '@/features/students/types'
import { ZodError } from 'zod'

/**
 * GET /api/students
 * List students with search and filtering
 */
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)

        const params = {
            query: searchParams.get('query') || undefined,
            class: searchParams.get('class') || undefined,
            house: searchParams.get('house') as 'YELLOW' | 'BLUE' | 'RED' | 'GREEN' | 'PURPLE' | undefined,
            status: searchParams.get('status') as 'active' | 'inactive' | 'all' | undefined,
            page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
            limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20,
        }

        // Validate params
        const validatedParams = StudentSearchSchema.parse(params)

        const result = await studentService.list(validatedParams)

        return NextResponse.json(result)
    } catch (error) {
        console.error('Error listing students:', error)
        if (error instanceof ZodError) {
            return NextResponse.json(
                { error: 'Invalid parameters', details: error.issues },
                { status: 400 }
            )
        }
        return NextResponse.json(
            { error: 'Failed to list students' },
            { status: 500 }
        )
    }
}

/**
 * POST /api/students
 * Create a new student
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()

        // Validate input
        const validatedData = CreateStudentSchema.parse(body)

        // Create student
        const student = await studentService.create(validatedData)

        return NextResponse.json(student, { status: 201 })
    } catch (error) {
        console.error('Error creating student:', error)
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
            { error: 'Failed to create student' },
            { status: 500 }
        )
    }
}
