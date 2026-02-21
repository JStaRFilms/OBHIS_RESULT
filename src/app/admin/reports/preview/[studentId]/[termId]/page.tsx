'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
    ReportCardData,
    SCHOOL_CONFIG,
    GRADE_REMARKS,
    generateReportCardHTML,
} from '@/lib/pdf';

interface ReportCardApiResponse {
    student: {
        id: string;
        name: string;
        regNo: string;
        class: string;
        house: string;
    };
    term: {
        id: string;
        name: string;
        session: string;
        nextTermBegins?: number;
    };
    scores: Array<{
        subjectId: string;
        subjectName: string;
        subjectCode: string;
        ca1: number;
        ca2: number;
        ca3: number;
        exam: number;
        total: number;
        grade: string;
    }>;
    termResult: {
        totalScore: number;
        averageScore: number;
        position?: number;
        totalStudents?: number;
        psychomotor?: {
            handwriting?: string;
            creativeActivities?: string;
            physicalActivity?: string;
            music?: string;
        };
        affectiveDomain?: {
            punctuality: number;
            attentiveness: number;
            honesty: number;
            obedience: number;
            cooperation: number;
            selfControl: number;
            neatness: number;
            leadership: number;
            responsibility: number;
        };
        teacherComment?: string;
        headTeacherComment?: string;
        timesSchoolOpened?: number;
        timesPresent?: number;
    } | null;
    teacherName: string;
}

function PreviewContent() {
    const params = useParams();
    const studentId = params.studentId as string;
    const termId = params.termId as string;

    const [data, setData] = useState<ReportCardApiResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [htmlContent, setHtmlContent] = useState<string>('');

    useEffect(() => {
        async function fetchReportCardData() {
            try {
                const res = await fetch(`/api/reports/data/${studentId}/${termId}`);
                if (!res.ok) {
                    throw new Error('Failed to fetch report card data');
                }
                const result = await res.json();
                setData(result);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
            } finally {
                setLoading(false);
            }
        }

        if (studentId && termId) {
            fetchReportCardData();
        }
    }, [studentId, termId]);

    // Generate HTML when data is loaded
    useEffect(() => {
        if (data && data.termResult) {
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
            };

            const html = generateReportCardHTML(reportCardData);
            setHtmlContent(html);
        }
    }, [data]);

    const downloadPDF = () => {
        window.open(`/api/reports/report-card/${studentId}/${termId}`, '_blank');
    };

    const printReport = () => {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(htmlContent);
            printWindow.document.close();
            printWindow.print();
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                    <p className="mt-2 text-neutral-500">Loading report card...</p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600 mb-4">{error || 'Report card not found'}</p>
                    <Link href="/admin/reports" className="text-primary-600 hover:text-primary-700">
                        ← Back to Reports
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200 h-16 flex items-center justify-between px-6 shadow-sm sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <Link href="/admin/reports" className="text-neutral-500 hover:text-neutral-700">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </Link>
                    <div>
                        <h1 className="text-lg font-bold text-neutral-900">Report Card Preview</h1>
                        <p className="text-xs text-neutral-500">
                            {data.student.name} • {data.term.name} Term • {data.term.session}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={printReport}
                        className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                    >
                        Print
                    </button>
                    <button
                        onClick={downloadPDF}
                        className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 shadow-sm flex items-center"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Download PDF
                    </button>
                </div>
            </header>

            {/* Preview Content */}
            <div className="p-6 md:p-8">
                <div className="max-w-4xl mx-auto">
                    <div
                        className="bg-white shadow-lg"
                        dangerouslySetInnerHTML={{ __html: htmlContent }}
                    />
                </div>
            </div>
        </div>
    );
}

export default function ReportCardPreviewPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
            }
        >
            <PreviewContent />
        </Suspense>
    );
}
