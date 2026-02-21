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
    headTeacherComment?: string;
}

function HeadTeacherCommentsContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [terms, setTerms] = useState<Term[]>([]);
    const [classes, setClasses] = useState<string[]>([]);
    const [students, setStudents] = useState<StudentWithResult[]>([]);
    const [selectedTermId, setSelectedTermId] = useState(searchParams.get('termId') || '');
    const [selectedClass, setSelectedClass] = useState(searchParams.get('class') || '');
    const [selectedStudent, setSelectedStudent] = useState<StudentWithResult | null>(null);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingTerms, setLoadingTerms] = useState(true);
    const [loadingClasses, setLoadingClasses] = useState(true);
    const [saving, setSaving] = useState(false);

    // Fetch terms
    useEffect(() => {
        async function fetchTerms() {
            try {
                const res = await fetch('/api/terms');
                if (res.ok) {
                    const data = await res.json();
                    setTerms(
                        data.map((t: any) => ({
                            id: t.id,
                            name: t.name,
                            sessionName: t.sessionName || 'Unknown Session',
                            isCurrent: t.isCurrent,
                        }))
                    );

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

    // Fetch classes
    useEffect(() => {
        async function fetchClasses() {
            try {
                const res = await fetch('/api/students?limit=1000');
                if (res.ok) {
                    const data = await res.json();
                    const uniqueClasses = [
                        ...new Set(
                            data.students?.map((s: { currentClass: string }) => s.currentClass).filter(Boolean) || []
                        ),
                    ];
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
    const fetchStudents = useCallback(async () => {
        if (!selectedTermId || !selectedClass) {
            setStudents([]);
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(
                `/api/scores/students-with-results?termId=${selectedTermId}&className=${encodeURIComponent(selectedClass)}`
            );
            if (res.ok) {
                const data = await res.json();
                setStudents(data);
            } else {
                setStudents([]);
            }
        } catch (error) {
            console.error('Failed to fetch students:', error);
            setStudents([]);
        } finally {
            setLoading(false);
        }
    }, [selectedTermId, selectedClass]);

    useEffect(() => {
        fetchStudents();
    }, [fetchStudents]);

    // Update URL params
    const updateParams = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        router.push(`/admin/reports/comments?${params.toString()}`);
    };

    // Select student for commenting
    const selectStudent = (student: StudentWithResult) => {
        setSelectedStudent(student);
        setComment(student.headTeacherComment || '');
    };

    // Save comment
    const saveComment = async () => {
        if (!selectedStudent || !selectedTermId) return;

        if (comment.length > 500) {
            alert('Comment must be 500 characters or less');
            return;
        }

        setSaving(true);
        try {
            const res = await fetch('/api/scores/head-teacher-comment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studentId: selectedStudent.id,
                    termId: selectedTermId,
                    comment,
                }),
            });

            if (res.ok) {
                // Update local state
                setStudents((prev) =>
                    prev.map((s) =>
                        s.id === selectedStudent.id
                            ? { ...s, hasHeadTeacherComment: true, headTeacherComment: comment }
                            : s
                    )
                );
                setSelectedStudent((prev) =>
                    prev ? { ...prev, hasHeadTeacherComment: true, headTeacherComment: comment } : null
                );
                alert('Comment saved successfully!');
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to save comment');
            }
        } catch (error) {
            console.error('Failed to save comment:', error);
            alert('Failed to save comment');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200 h-16 flex items-center justify-between px-6 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/reports"
                        className="text-xl font-serif font-bold text-primary-900"
                    >
                        OBHIS RMS
                    </Link>
                    <span className="h-6 w-px bg-neutral-200"></span>
                    <nav className="flex space-x-4">
                        <Link
                            href="/admin"
                            className="text-sm font-medium text-neutral-500 hover:text-primary-600"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/admin/reports"
                            className="text-sm font-medium text-neutral-500 hover:text-primary-600"
                        >
                            Reports
                        </Link>
                        <span className="text-sm font-medium text-primary-600">
                            Head Teacher Comments
                        </span>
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
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Head Teacher Comments
                        </h1>
                        <p className="text-neutral-500 text-sm mt-1">
                            Add principal's comments to student report cards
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

                    {/* Main Content Grid */}
                    {selectedTermId && selectedClass && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Students List */}
                            <div className="lg:col-span-2">
                                <div className="bg-white rounded-lg border border-neutral-200 shadow-sm">
                                    <div className="p-4 border-b border-neutral-200">
                                        <h2 className="text-lg font-semibold">Students</h2>
                                        <p className="text-sm text-neutral-500">
                                            {students.filter((s) => s.hasHeadTeacherComment).length} of{' '}
                                            {students.length} have comments
                                        </p>
                                    </div>

                                    {loading ? (
                                        <div className="p-8 text-center text-neutral-500">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                                            <p className="mt-2">Loading students...</p>
                                        </div>
                                    ) : students.length === 0 ? (
                                        <div className="p-8 text-center text-neutral-500">
                                            No students found in this class
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-neutral-200 max-h-[600px] overflow-y-auto">
                                            {students.map((student) => (
                                                <button
                                                    key={student.id}
                                                    onClick={() => selectStudent(student)}
                                                    className={`w-full p-4 text-left hover:bg-neutral-50 transition-colors ${selectedStudent?.id === student.id
                                                        ? 'bg-primary-50 border-l-4 border-primary-500'
                                                        : ''
                                                        }`}
                                                >
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <div className="font-medium text-neutral-900">
                                                                {student.name}
                                                            </div>
                                                            <div className="text-sm text-neutral-500">
                                                                {student.regNo} • {student.class}
                                                            </div>
                                                            {student.hasResult && (
                                                                <div className="text-xs text-neutral-400 mt-1">
                                                                    Avg: {student.averageScore?.toFixed(2)} • Pos:{' '}
                                                                    {student.position || '-'}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            {student.hasHeadTeacherComment ? (
                                                                <span className="inline-flex px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                                                                    ✓ Commented
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex px-2 py-1 text-xs rounded-full bg-neutral-100 text-neutral-600">
                                                                    Pending
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Comment Editor */}
                            <div className="lg:col-span-1">
                                <div className="bg-white rounded-lg border border-neutral-200 shadow-sm sticky top-24">
                                    {selectedStudent ? (
                                        <div className="p-6">
                                            <h3 className="text-lg font-semibold mb-4">
                                                Comment for {selectedStudent.name}
                                            </h3>

                                            <div className="mb-4">
                                                <div className="text-sm text-neutral-500 mb-2">
                                                    Student: {selectedStudent.regNo}
                                                </div>
                                                {selectedStudent.averageScore && (
                                                    <div className="text-sm text-neutral-500">
                                                        Average: {selectedStudent.averageScore.toFixed(2)} | Position:{' '}
                                                        {selectedStudent.position || '-'}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-neutral-700 mb-1">
                                                    Head Teacher's Comment
                                                </label>
                                                <textarea
                                                    value={comment}
                                                    onChange={(e) => setComment(e.target.value)}
                                                    maxLength={500}
                                                    rows={6}
                                                    className="w-full border border-neutral-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                                    placeholder="Enter head teacher's comment..."
                                                />
                                                <div className="flex justify-between mt-1">
                                                    <span className="text-xs text-neutral-400">
                                                        {comment.length}/500 characters
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={saveComment}
                                                    disabled={saving}
                                                    className="flex-1 px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 disabled:opacity-50"
                                                >
                                                    {saving ? 'Saving...' : 'Save Comment'}
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setSelectedStudent(null);
                                                        setComment('');
                                                    }}
                                                    className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-8 text-center text-neutral-500">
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
                                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                                />
                                            </svg>
                                            <p className="mt-2">Select a student to add a comment</p>
                                        </div>
                                    )}
                                </div>
                            </div>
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
                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                />
                            </svg>
                            <p className="mt-2">
                                Select a term and class to add head teacher comments
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default function HeadTeacherCommentsPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
            }
        >
            <HeadTeacherCommentsContent />
        </Suspense>
    );
}
