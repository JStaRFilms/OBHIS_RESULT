'use client'

// Result Entry Page - Spreadsheet-style score entry
import { useEffect, useState, useCallback, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ScoreEntryGrid } from '@/features/results/components/ScoreEntryGrid'
import type { StudentScoreRow, ScoreListResponse, BulkScoreResponse } from '@/features/results/types'

type TabType = 'scores' | 'psychomotor' | 'affective'

function ResultEntryContent() {
    const searchParams = useSearchParams()
    const router = useRouter()

    const subjectId = searchParams.get('subjectId')
    const classId = searchParams.get('classId')
    const termId = searchParams.get('termId')

    const [data, setData] = useState<ScoreListResponse | null>(null)
    const [students, setStudents] = useState<StudentScoreRow[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [lastSaved, setLastSaved] = useState<Date | null>(null)
    const [activeTab, setActiveTab] = useState<TabType>('scores')
    const [filterText, setFilterText] = useState('')

    // Fetch scores data
    useEffect(() => {
        async function fetchScores() {
            if (!subjectId || !classId || !termId) {
                setLoading(false)
                return
            }

            try {
                const res = await fetch(`/api/scores?termId=${termId}&subjectId=${subjectId}&classId=${encodeURIComponent(classId)}`)
                if (res.ok) {
                    const result: ScoreListResponse = await res.json()
                    setData(result)
                    setStudents(result.students)
                } else {
                    console.error('Failed to fetch scores')
                }
            } catch (error) {
                console.error('Failed to fetch scores:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchScores()
    }, [subjectId, classId, termId])

    // Handle score change
    const handleScoreChange = useCallback((studentId: string, field: string, value: number) => {
        setStudents(prev => prev.map(student => {
            if (student.studentId === studentId) {
                return { ...student, [field]: value }
            }
            return student
        }))
    }, [])

    // Save draft
    const handleSaveDraft = async () => {
        if (!data) return

        setSaving(true)
        try {
            const res = await fetch('/api/scores/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    termId: data.context.termId,
                    subjectId: data.context.subjectId,
                    classId: data.context.classId,
                    action: 'draft',
                    scores: students.map(s => ({
                        studentId: s.studentId,
                        ca1: s.ca1,
                        ca2: s.ca2,
                        ca3: s.ca3,
                        exam: s.exam,
                    })),
                }),
            })

            const result: BulkScoreResponse = await res.json()
            if (result.success) {
                setLastSaved(new Date())
            } else {
                console.error('Save failed:', result.errors)
            }
        } catch (error) {
            console.error('Failed to save:', error)
        } finally {
            setSaving(false)
        }
    }

    // Submit scores
    const handleSubmit = async () => {
        if (!data) return

        // Check if all students have complete scores
        const incompleteStudents = students.filter(s => {
            const total = s.ca1 + s.ca2 + s.ca3 + s.exam
            return total === 0
        })

        if (incompleteStudents.length > 0) {
            const confirm = window.confirm(
                `${incompleteStudents.length} student(s) have no scores entered. They will be saved with 0. Continue?`
            )
            if (!confirm) return
        }

        setSaving(true)
        try {
            const res = await fetch('/api/scores/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    termId: data.context.termId,
                    subjectId: data.context.subjectId,
                    classId: data.context.classId,
                    action: 'submit',
                    scores: students.map(s => ({
                        studentId: s.studentId,
                        ca1: s.ca1,
                        ca2: s.ca2,
                        ca3: s.ca3,
                        exam: s.exam,
                    })),
                }),
            })

            const result: BulkScoreResponse = await res.json()
            if (result.success) {
                alert(`Successfully submitted ${result.submitted} scores!`)
                router.push('/teacher/results')
            } else {
                console.error('Submit failed:', result.errors)
                alert('Some scores could not be submitted. Please check and try again.')
            }
        } catch (error) {
            console.error('Failed to submit:', error)
            alert('Failed to submit scores. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    // Filter students
    const filteredStudents = filterText
        ? students.filter(s =>
            `${s.lastName} ${s.firstName} ${s.middleName || ''}`.toLowerCase().includes(filterText.toLowerCase()) ||
            s.regNo.toLowerCase().includes(filterText.toLowerCase())
        )
        : students

    // Check if any scores are submitted
    const hasSubmittedScores = students.some(s => s.status === 'SUBMITTED')

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-neutral-500">Loading...</div>
            </div>
        )
    }

    if (!data) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-neutral-500 mb-4">No data found. Please select a subject and class.</p>
                    <Link href="/teacher/results" className="text-primary-600 hover:text-primary-700">
                        ← Back to Results
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="h-screen flex flex-col bg-neutral-50">
            {/* Header */}
            <header className="h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-6 flex-shrink-0">
                <div className="flex items-center gap-4">
                    <Link href="/teacher/results" className="text-neutral-500 hover:text-neutral-700">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </Link>
                    <div>
                        <h1 className="text-lg font-bold text-neutral-900 leading-tight">{data.subject.name}</h1>
                        <p className="text-xs text-neutral-500">{classId} • {data.term.sessionName} {data.term.name} Term</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {lastSaved && (
                        <span className="text-xs text-neutral-400 mr-2">
                            Last saved: {lastSaved.toLocaleTimeString()}
                        </span>
                    )}
                    <button
                        onClick={handleSaveDraft}
                        disabled={saving || hasSubmittedScores}
                        className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? 'Saving...' : 'Save Draft'}
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={saving || hasSubmittedScores}
                        className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 shadow-sm flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Submit Scores
                    </button>
                </div>
            </header>

            {/* Tabs */}
            <div className="bg-white border-b border-neutral-200 px-6 flex-shrink-0">
                <nav className="-mb-px flex space-x-6">
                    <button
                        onClick={() => setActiveTab('scores')}
                        className={`py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'scores'
                                ? 'border-primary-500 text-primary-600'
                                : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                            }`}
                    >
                        Academic Scores
                    </button>
                    <button
                        onClick={() => setActiveTab('psychomotor')}
                        className={`py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'psychomotor'
                                ? 'border-primary-500 text-primary-600'
                                : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                            }`}
                    >
                        Psychomotor Skills
                    </button>
                    <button
                        onClick={() => setActiveTab('affective')}
                        className={`py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'affective'
                                ? 'border-primary-500 text-primary-600'
                                : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                            }`}
                    >
                        Affective Domain
                    </button>
                </nav>
            </div>

            {/* Toolbar */}
            <div className="bg-neutral-50 border-b border-neutral-200 px-6 py-2 flex items-center justify-between flex-shrink-0">
                <div className="text-xs text-neutral-500">
                    <strong>Tip:</strong> Use <kbd className="px-1 py-0.5 bg-white border border-neutral-300 rounded text-xs font-sans">Enter</kbd> to move down, <kbd className="px-1 py-0.5 bg-white border border-neutral-300 rounded text-xs font-sans">Tab</kbd> to move right.
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Filter student..."
                            value={filterText}
                            onChange={(e) => setFilterText(e.target.value)}
                            className="pl-8 pr-2 py-1 text-sm border border-neutral-300 rounded-md w-48 focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                        />
                        <svg className="w-4 h-4 text-neutral-400 absolute left-2 top-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Content */}
            {activeTab === 'scores' && (
                <ScoreEntryGrid
                    students={filteredStudents}
                    subject={data.subject}
                    onScoreChange={handleScoreChange}
                    readOnly={hasSubmittedScores}
                />
            )}

            {activeTab === 'psychomotor' && (
                <div className="flex-1 overflow-auto p-6">
                    <div className="max-w-2xl mx-auto space-y-6">
                        {filteredStudents.map(student => (
                            <div key={student.studentId} className="bg-white rounded-lg border border-neutral-200 p-4">
                                <div className="mb-4">
                                    <h4 className="font-medium text-neutral-900">
                                        {student.lastName}, {student.firstName} {student.middleName || ''}
                                    </h4>
                                    <p className="text-sm text-neutral-500">{student.regNo}</p>
                                </div>
                                <p className="text-sm text-neutral-400">Psychomotor skills form will be displayed here</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'affective' && (
                <div className="flex-1 overflow-auto p-6">
                    <div className="max-w-2xl mx-auto space-y-6">
                        {filteredStudents.map(student => (
                            <div key={student.studentId} className="bg-white rounded-lg border border-neutral-200 p-4">
                                <div className="mb-4">
                                    <h4 className="font-medium text-neutral-900">
                                        {student.lastName}, {student.firstName} {student.middleName || ''}
                                    </h4>
                                    <p className="text-sm text-neutral-500">{student.regNo}</p>
                                </div>
                                <p className="text-sm text-neutral-400">Affective domain form will be displayed here</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Footer Status */}
            <div className="h-8 bg-neutral-100 border-t border-neutral-200 flex items-center justify-between px-4 text-xs text-neutral-500 flex-shrink-0">
                <span>
                    {hasSubmittedScores ? 'Scores submitted - Read only mode' : 'Draft mode - Changes not saved'}
                </span>
                <span>{filteredStudents.length} Students loaded</span>
            </div>
        </div>
    )
}

export default function ResultEntryPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-neutral-500">Loading...</div>
            </div>
        }>
            <ResultEntryContent />
        </Suspense>
    )
}
