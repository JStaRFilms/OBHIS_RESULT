// API Route for fetching students with their results for a term and class
import { NextRequest, NextResponse } from 'next/server';
import { reportCardService } from '@/features/reports/report-card.service';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const termId = searchParams.get('termId');
        const className = searchParams.get('className');

        if (!termId || !className) {
            return NextResponse.json(
                { error: 'termId and className are required' },
                { status: 400 }
            );
        }

        const studentsWithResults = await reportCardService.getStudentsWithResults(
            className,
            termId
        );

        return NextResponse.json(studentsWithResults);
    } catch (error) {
        console.error('Error fetching students with results:', error);
        return NextResponse.json(
            { error: 'Failed to fetch students with results' },
            { status: 500 }
        );
    }
}
