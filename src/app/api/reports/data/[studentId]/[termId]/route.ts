// API Route for fetching report card data for preview
import { NextRequest, NextResponse } from 'next/server';
import { reportCardService } from '@/features/reports/report-card.service';

interface RouteParams {
    params: Promise<{
        studentId: string;
        termId: string;
    }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { studentId, termId } = await params;

        if (!studentId || !termId) {
            return NextResponse.json(
                { error: 'Student ID and Term ID are required' },
                { status: 400 }
            );
        }

        // Fetch report card data
        const data = await reportCardService.getReportCardData(studentId, termId);

        if (!data) {
            return NextResponse.json(
                { error: 'Report card data not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(data);
    } catch (error) {
        console.error('Error fetching report card data:', error);
        return NextResponse.json(
            { error: 'Failed to fetch report card data' },
            { status: 500 }
        );
    }
}
