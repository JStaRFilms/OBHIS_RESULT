// API Route for batch report card PDF generation
import { NextRequest, NextResponse } from 'next/server';
import { reportCardService } from '@/features/reports/report-card.service';
import {
    generateBatchReportCards,
    ReportCardData,
    SCHOOL_CONFIG,
    GRADE_REMARKS,
} from '@/lib/pdf';
import archiver from 'archiver';

interface BatchRequest {
    studentIds: string[];
    termId: string;
}

export async function POST(request: NextRequest) {
    try {
        const body: BatchRequest = await request.json();
        const { studentIds, termId } = body;

        if (!studentIds || studentIds.length === 0 || !termId) {
            return NextResponse.json(
                { error: 'Student IDs and Term ID are required' },
                { status: 400 }
            );
        }

        // Fetch report card data for all students
        const reportCardDataList: ReportCardData[] = [];

        for (const studentId of studentIds) {
            try {
                const data = await reportCardService.getReportCardData(studentId, termId);

                if (data && data.termResult) {
                    reportCardDataList.push({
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
                                creativeActivities:
                                    data.termResult.psychomotor.creativeActivities || '-',
                                physicalActivity:
                                    data.termResult.psychomotor.physicalActivity || '-',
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
                    });
                }
            } catch (error) {
                console.error(`Error fetching data for student ${studentId}:`, error);
                // Continue with other students
            }
        }

        if (reportCardDataList.length === 0) {
            return NextResponse.json(
                { error: 'No valid report cards found' },
                { status: 404 }
            );
        }

        // Generate all PDFs
        const pdfs = await generateBatchReportCards(reportCardDataList);

        // Create ZIP archive
        const chunks: Buffer[] = [];
        const archive = archiver('zip', { zlib: { level: 9 } });

        archive.on('data', (chunk) => chunks.push(chunk));

        const archivePromise = new Promise<Buffer>((resolve, reject) => {
            archive.on('end', () => resolve(Buffer.concat(chunks)));
            archive.on('error', reject);
        });

        // Add each PDF to the archive
        for (const [regNo, pdf] of pdfs) {
            const student = reportCardDataList.find((d) => d.student.regNo === regNo);
            const filename = `report-card-${regNo}-${student?.term.name.toLowerCase()}.pdf`;
            archive.append(pdf, { name: filename });
        }

        archive.finalize();

        const zipBuffer = await archivePromise;

        // Return ZIP file
        return new NextResponse(new Uint8Array(zipBuffer), {
            headers: {
                'Content-Type': 'application/zip',
                'Content-Disposition': `attachment; filename="report-cards-batch.zip"`,
                'Cache-Control': 'no-cache',
            },
        });
    } catch (error) {
        console.error('Error generating batch report cards:', error);
        return NextResponse.json(
            { error: 'Failed to generate batch report cards' },
            { status: 500 }
        );
    }
}
