'use client'

// Teacher Results Dashboard
import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { TeacherAssignment } from '@/features/results/types'

interface Session {
    id: string
    name: string
    isCurrent: boolean
    terms: {
        id: string
        name: string
        isCurrent: boolean
    }[]
}

export default function TeacherResultsPage() {
    const [assignments, setAssignments] = useState<TeacherAssignment[]>([])
    const [sessions, setSessions] = useState<Session[]>([])
    const [selectedSession, setSelectedSession] = useState<string>('')
    const [selectedTerm, setSelectedTerm] = useState<string>('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            try {
                // Fetch teacher assignments
                const assignmentsRes = await fetch('/api/scores', { method: 'POST' })
                if (assignmentsRes.ok) {
                    const data = await assignmentsRes.json()
                    setAssignments(data.assignments || [])
                }

                // Fetch sessions with terms
                const sessionsRes = await fetch('/api/sessions')
                if (sessionsRes.ok) {
                    const data = await sessionsRes.json()
                    setSessions(data.sessions || [])

                    // Set current session and term as default
                    const currentSession = data.sessions?.find((s: Session) => s.isCurrent)
                    if (currentSession) {
                        setSelectedSession(currentSession.id)
                        const currentTerm = currentSession.terms?.find((t: { isCurrent: boolean }) => t.isCurrent)
                        if (currentTerm) {
                            setSelectedTerm(currentTerm.id)
                        }
                    }
                }
            } catch (error) {
                console.error('Failed to fetch data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    // Get current term name
    const getCurrentTermName = () => {
        for (const session of sessions) {
            const term = session.terms.find(t => t.id === selectedTerm)
            if (term) {
                return `${session.name} ${term.name} Term`
            }
        }
        return 'Select Term'
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-neutral-500">Loading...</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-neutral-900">Result Entry</h1>
                            <p className="text-sm text-neutral-500">Enter and manage student scores</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <select
                                value={selectedSession}
                                onChange={(e) => {
                                    setSelectedSession(e.target.value)
                                    const session = sessions.find(s => s.id === e.target.value)
                                    if (session?.terms?.[0]) {
                                        setSelectedTerm(session.terms[0].id)
                                    }
                                }}
                                className="px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="">Select Session</option>
                                {sessions.map(session => (
                                    <option key={session.id} value={session.id}>
                                        {session.name} {session.isCurrent ? '(Current)' : ''}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={selectedTerm}
                                onChange={(e) => setSelectedTerm(e.target.value)}
                                className="px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="">Select Term</option>
                                {sessions
                                    .find(s => s.id === selectedSession)
                                    ?.terms.map(term => (
                                        <option key={term.id} value={term.id}>
                                            {term.name} Term {term.isCurrent ? '(Current)' : ''}
                                        </option>
                                    ))}
                            </select>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {assignments.length === 0 ? (
                    <div className="bg-white rounded-lg border border-neutral-200 p-8 text-center">
                        <div className="text-neutral-400 mb-4">
                            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-neutral-900 mb-2">No Subject Assignments</h3>
                        <p className="text-neutral-500">You have not been assigned to any subjects yet. Contact the administrator.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-neutral-200 bg-neutral-50">
                                <h2 className="text-lg font-semibold text-neutral-900">Your Subject Assignments</h2>
                                <p className="text-sm text-neutral-500">Select a subject and class to enter scores for {getCurrentTermName()}</p>
                            </div>
                            <div className="divide-y divide-neutral-200">
                                {assignments.map((assignment) => (
                                    <div key={assignment.subjectId} className="p-6">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <h3 className="text-lg font-medium text-neutral-900">{assignment.subjectName}</h3>
                                                <p className="text-sm text-neutral-500">{assignment.subjectCode}</p>
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <p className="text-sm text-neutral-600 mb-3">Assigned Classes:</p>
                                            <div className="flex flex-wrap gap-2">
                                                {assignment.classes.map((className) => (
                                                    <Link
                                                        key={className}
                                                        href={`/teacher/results/entry?subjectId=${assignment.subjectId}&classId=${className}&termId=${selectedTerm}`}
                                                        className="inline-flex items-center px-4 py-2 bg-primary-50 text-primary-700 rounded-md text-sm font-medium hover:bg-primary-100 transition-colors"
                                                    >
                                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                        </svg>
                                                        {className}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
