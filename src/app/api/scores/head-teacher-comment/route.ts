// API Route for saving head teacher comments
import { NextRequest, NextResponse } from 'next/server';
import { reportCardService } from '@/features/reports/report-card.service';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { studentId, termId, comment } = body;

        if (!studentId || !termId) {
            return NextResponse.json(
                { error: 'Student ID and Term ID are required' },
                { status: 400 }
            );
        }

        if (comment && comment.length > 500) {
            return NextResponse.json(
                { error: 'Comment must be 500 characters or less' },
                { status: 400 }
            );
        }

        // Save comment
        await reportCardService.updateHeadTeacherComment(studentId, termId, comment || '');

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error saving head teacher comment:', error);
        return NextResponse.json(
            { error: 'Failed to save head teacher comment' },
            { status: 500 }
        );
    }
}
