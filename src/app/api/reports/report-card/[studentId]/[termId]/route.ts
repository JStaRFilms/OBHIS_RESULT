// API Route for generating single report card PDF
import { NextRequest, NextResponse } from 'next/server';
import { reportCardService } from '@/features/reports/report-card.service';
import {
    generateReportCardPDF,
    generateReportCardFilename,
    ReportCardData,
    SCHOOL_CONFIG,
    GRADE_REMARKS,
} from '@/lib/pdf';

interface RouteParams {
    params: Promise<{
        studentId: string;
        termId: string;
    }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { studentId, termId } = await params;

        // Validate IDs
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

        if (!data.termResult) {
            return NextResponse.json(
                { error: 'No term result found for this student' },
                { status: 404 }
            );
        }

        // Transform data for PDF generation
        const reportCardData: ReportCardData = {
            school: SCHOOL_CONFIG,
            student: {
                id: data.student.id,
                name: data.student.name,
                regNo: data.student.regNo,
                class: data.student.class,
                house: data.student.house,
            },
            term: {
                id: data.term.id,
                session: data.term.session,
                name: data.term.name,
                nextTermBegins: data.term.nextTermBegins
                    ? new Date(data.term.nextTermBegins)
                    : undefined,
            },
            results: {
                scores: data.scores.map((score) => ({
                    subjectId: score.subjectId,
                    subjectName: score.subjectName,
                    subjectCode: score.subjectCode,
                    ca1: score.ca1,
                    ca2: score.ca2,
                    ca3: score.ca3,
                    exam: score.exam,
                    total: score.total,
                    grade: score.grade,
                    remark: GRADE_REMARKS[score.grade] || '',
                })),
                totalScore: data.termResult.totalScore,
                averageScore: data.termResult.averageScore,
                position: data.termResult.position || 0,
                totalStudents: data.termResult.totalStudents || 0,
            },
            psychomotor: data.termResult.psychomotor
                ? {
                    handwriting: data.termResult.psychomotor.handwriting || '-',
                    creativeActivities: data.termResult.psychomotor.creativeActivities || '-',
                    physicalActivity: data.termResult.psychomotor.physicalActivity || '-',
                    music: data.termResult.psychomotor.music || '-',
                }
                : undefined,
            affectiveDomain: data.termResult.affectiveDomain
                ? {
                    punctuality: data.termResult.affectiveDomain.punctuality || 3,
                    attentiveness: data.termResult.affectiveDomain.attentiveness || 3,
                    honesty: data.termResult.affectiveDomain.honesty || 3,
                    obedience: data.termResult.affectiveDomain.obedience || 3,
                    cooperation: data.termResult.affectiveDomain.cooperation || 3,
                    selfControl: data.termResult.affectiveDomain.selfControl || 3,
                    neatness: data.termResult.affectiveDomain.neatness || 3,
                    leadership: data.termResult.affectiveDomain.leadership || 3,
                    responsibility: data.termResult.affectiveDomain.responsibility || 3,
                }
                : undefined,
            attendance: data.termResult.timesSchoolOpened
                ? {
                    timesSchoolOpened: data.termResult.timesSchoolOpened,
                    timesPresent: data.termResult.timesPresent || 0,
                    timesAbsent:
                        (data.termResult.timesSchoolOpened || 0) -
                        (data.termResult.timesPresent || 0),
                }
                : undefined,
            comments: {
                teacher: data.termResult.teacherComment || '',
                teacherName: data.teacherName,
                headTeacher: data.termResult.headTeacherComment || '',
            },
            generatedAt: new Date(),
        };

        // Generate PDF
        const pdf = await generateReportCardPDF(reportCardData);

        // Generate filename
        const filename = generateReportCardFilename(
            data.student.regNo,
            data.term.name,
            data.term.session
        );

        // Return PDF as download
        return new NextResponse(new Uint8Array(pdf), {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="${filename}"`,
                'Cache-Control': 'no-cache',
            },
        });
    } catch (error) {
        console.error('Error generating report card PDF:', error);
        return NextResponse.json(
            { error: 'Failed to generate report card PDF' },
            { status: 500 }
        );
    }
}
