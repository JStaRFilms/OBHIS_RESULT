'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';

interface Term {
    id: string;
    name: string;
    sessionName: string;
    isCurrent: boolean;
}

interface StudentWithResult {
    id: string;
    regNo: string;
    name: string;
    class: string;
    hasResult: boolean;
    status: string | null;
    averageScore: number | null;
    position: number | null;
    hasHeadTeacherComment: boolean;
}

function ReportsDashboardContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [terms, setTerms] = useState<Term[]>([]);
    const [classes, setClasses] = useState<string[]>([]);
    const [studentsWithResults, setStudentsWithResults] = useState<StudentWithResult[]>([]);
    const [selectedTermId, setSelectedTermId] = useState(searchParams.get('termId') || '');
    const [selectedClass, setSelectedClass] = useState(searchParams.get('class') || '');
    const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(false);
    const [loadingTerms, setLoadingTerms] = useState(true);
    const [loadingClasses, setLoadingClasses] = useState(true);

    // Fetch terms
    useEffect(() => {
        async function fetchTerms() {
            try {
                const res = await fetch('/api/terms');
                if (res.ok) {
                    const data = await res.json();
                    setTerms(data.map((t: any) => ({
                        id: t.id,
                        name: t.name,
                        sessionName: t.sessionName || 'Unknown Session',
                        isCurrent: t.isCurrent,
                    })));

                    // Set current term as default
                    const currentTerm = data.find((t: any) => t.isCurrent);
                    if (currentTerm && !selectedTermId) {
                        setSelectedTermId(currentTerm.id);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch terms:', error);
            } finally {
                setLoadingTerms(false);
            }
        }
        fetchTerms();
    }, []);

    // Fetch classes (from students)
    useEffect(() => {
        async function fetchClasses() {
            try {
                const res = await fetch('/api/students?limit=1000');
                if (res.ok) {
                    const data = await res.json();
                    const uniqueClasses = [...new Set(data.students?.map((s: { currentClass: string }) => s.currentClass).filter(Boolean) || [])];
                    setClasses(uniqueClasses.sort() as string[]);
                }
            } catch (error) {
                console.error('Failed to fetch classes:', error);
            } finally {
                setLoadingClasses(false);
            }
        }
        fetchClasses();
    }, []);

    // Fetch students with results
    const fetchStudentsWithResults = useCallback(async () => {
        if (!selectedTermId || !selectedClass) {
            setStudentsWithResults([]);
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`/api/scores/students-with-results?termId=${selectedTermId}&className=${encodeURIComponent(selectedClass)}`);
            if (res.ok) {
                const data = await res.json();
                setStudentsWithResults(data);
            } else {
                setStudentsWithResults([]);
            }
        } catch (error) {
            console.error('Failed to fetch students with results:', error);
            setStudentsWithResults([]);
        } finally {
            setLoading(false);
        }
    }, [selectedTermId, selectedClass]);

    useEffect(() => {
        fetchStudentsWithResults();
    }, [fetchStudentsWithResults]);

    // Update URL params
    const updateParams = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        router.push(`/admin/reports?${params.toString()}`);
    };

    // Toggle student selection
    const toggleStudent = (studentId: string) => {
        const newSelected = new Set(selectedStudents);
        if (newSelected.has(studentId)) {
            newSelected.delete(studentId);
        } else {
            newSelected.add(studentId);
        }
        setSelectedStudents(newSelected);
    };

    // Select all students
    const selectAll = () => {
        setSelectedStudents(new Set(studentsWithResults.map((s) => s.id)));
    };

    // Deselect all
    const deselectAll = () => {
        setSelectedStudents(new Set());
    };

    // Download single report card
    const downloadReportCard = (studentId: string) => {
        if (!selectedTermId) return;
        window.open(`/api/reports/report-card/${studentId}/${selectedTermId}`, '_blank');
    };

    // Download batch report cards
    const downloadBatch = async () => {
        if (!selectedTermId || selectedStudents.size === 0) return;

        try {
            const response = await fetch('/api/reports/batch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentIds: Array.from(selectedStudents),
                    termId: selectedTermId,
                }),
            });

            if (!response.ok) throw new Error('Failed to generate batch');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'report-cards-batch.zip';
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading batch:', error);
            alert('Failed to generate batch report cards');
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200 h-16 flex items-center justify-between px-6 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link href="/admin" className="text-xl font-serif font-bold text-primary-900">
                        OBHIS RMS
                    </Link>
                    <span className="h-6 w-px bg-neutral-200"></span>
                    <nav className="flex space-x-4">
                        <Link href="/admin" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Dashboard
                        </Link>
                        <Link href="/admin/students" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Students
                        </Link>
                        <Link href="/admin/results/review" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Results
                        </Link>
                        <span className="text-sm font-medium text-primary-600">Reports</span>
                    </nav>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs">
                        AD
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="p-6 md:p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-neutral-900">Report Cards</h1>
                        <p className="text-neutral-500 text-sm mt-1">
                            Generate and download student report cards
                        </p>
                    </div>

                    {/* Filters */}
                    <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-6 mb-6">
                        <h2 className="text-lg font-semibold mb-4">Select Filters</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">
                                    Term
                                </label>
                                <select
                                    value={selectedTermId}
                                    onChange={(e) => {
                                        setSelectedTermId(e.target.value);
                                        updateParams('termId', e.target.value);
                                    }}
                                    disabled={loadingTerms}
                                    className="w-full border border-neutral-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                                >
                                    <option value="">Select Term</option>
                                    {terms.map((term) => (
                                        <option key={term.id} value={term.id}>
                                            {term.name} - {term.sessionName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">
                                    Class
                                </label>
                                <select
                                    value={selectedClass}
                                    onChange={(e) => {
                                        setSelectedClass(e.target.value);
                                        updateParams('class', e.target.value);
                                    }}
                                    disabled={loadingClasses}
                                    className="w-full border border-neutral-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                                >
                                    <option value="">Select Class</option>
                                    {classes.map((cls) => (
                                        <option key={cls} value={cls}>
                                            {cls}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Students List */}
                    {selectedTermId && selectedClass && (
                        <div className="bg-white rounded-lg border border-neutral-200 shadow-sm">
                            <div className="p-4 border-b border-neutral-200 flex justify-between items-center">
                                <div>
                                    <h2 className="text-lg font-semibold">Students</h2>
                                    <p className="text-sm text-neutral-500">
                                        {studentsWithResults.length} students found
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={selectAll}
                                        className="px-3 py-1 text-sm border border-neutral-300 rounded hover:bg-neutral-50"
                                    >
                                        Select All
                                    </button>
                                    <button
                                        onClick={deselectAll}
                                        className="px-3 py-1 text-sm border border-neutral-300 rounded hover:bg-neutral-50"
                                    >
                                        Deselect All
                                    </button>
                                    {selectedStudents.size > 0 && (
                                        <button
                                            onClick={downloadBatch}
                                            className="px-4 py-1 text-sm bg-primary-600 text-white rounded hover:bg-primary-700"
                                        >
                                            Download Selected ({selectedStudents.size})
                                        </button>
                                    )}
                                </div>
                            </div>

                            {loading ? (
                                <div className="p-8 text-center text-neutral-500">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                                    <p className="mt-2">Loading students...</p>
                                </div>
                            ) : studentsWithResults.length === 0 ? (
                                <div className="p-8 text-center text-neutral-500">
                                    No students found in this class
                                </div>
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-neutral-50 text-neutral-500 border-b border-neutral-200">
                                        <tr>
                                            <th className="px-4 py-3 font-medium uppercase tracking-wider text-xs">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedStudents.size === studentsWithResults.length && studentsWithResults.length > 0}
                                                    onChange={(e) => (e.target.checked ? selectAll() : deselectAll())}
                                                    className="rounded border-neutral-300"
                                                />
                                            </th>
                                            <th className="px-4 py-3 font-medium uppercase tracking-wider text-xs">Reg No</th>
                                            <th className="px-4 py-3 font-medium uppercase tracking-wider text-xs">Name</th>
                                            <th className="px-4 py-3 font-medium uppercase tracking-wider text-xs">Status</th>
                                            <th className="px-4 py-3 font-medium uppercase tracking-wider text-xs">Average</th>
                                            <th className="px-4 py-3 font-medium uppercase tracking-wider text-xs">Position</th>
                                            <th className="px-4 py-3 font-medium uppercase tracking-wider text-xs">HT Comment</th>
                                            <th className="px-4 py-3 text-right font-medium uppercase tracking-wider text-xs">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-200">
                                        {studentsWithResults.map((student) => (
                                            <tr key={student.id} className="hover:bg-neutral-50">
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedStudents.has(student.id)}
                                                        onChange={() => toggleStudent(student.id)}
                                                        className="rounded border-neutral-300"
                                                    />
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs">{student.regNo}</td>
                                                <td className="px-4 py-3 font-medium">{student.name}</td>
                                                <td className="px-4 py-3">
                                                    {student.hasResult ? (
                                                        <span
                                                            className={`inline-flex px-2 py-1 text-xs rounded-full ${student.status === 'PUBLISHED'
                                                                ? 'bg-green-100 text-green-800'
                                                                : student.status === 'COMPLETE'
                                                                    ? 'bg-blue-100 text-blue-800'
                                                                    : 'bg-yellow-100 text-yellow-800'
                                                                }`}
                                                        >
                                                            {student.status || 'INCOMPLETE'}
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex px-2 py-1 text-xs rounded-full bg-neutral-100 text-neutral-800">
                                                            NO RESULT
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">{student.averageScore?.toFixed(2) || '-'}</td>
                                                <td className="px-4 py-3">{student.position || '-'}</td>
                                                <td className="px-4 py-3">
                                                    {student.hasHeadTeacherComment ? (
                                                        <span className="text-green-600 text-sm">✓ Added</span>
                                                    ) : (
                                                        <span className="text-neutral-400 text-sm">Pending</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        {student.hasResult && (
                                                            <>
                                                                <Link
                                                                    href={`/admin/reports/preview/${student.id}/${selectedTermId}`}
                                                                    className="text-primary-600 hover:text-primary-800 text-sm"
                                                                >
                                                                    Preview
                                                                </Link>
                                                                <button
                                                                    onClick={() => downloadReportCard(student.id)}
                                                                    className="text-green-600 hover:text-green-800 text-sm"
                                                                >
                                                                    Download
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}

                    {/* Instructions when no filters selected */}
                    {(!selectedTermId || !selectedClass) && (
                        <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-8 text-center text-neutral-500">
                            <svg
                                className="mx-auto h-12 w-12 text-neutral-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                            <p className="mt-2">
                                Select a term and class to view students and generate report cards
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default function ReportsDashboardPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
            }
        >
            <ReportsDashboardContent />
        </Suspense>
    );
}
