/**
 * Student Dashboard
 * FR-035: Student portal for viewing own results
 */

'use client'

import { useAuth, roleDashboards } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useConvexQuery } from '@/lib/convex'
import { api } from '../../../convex/_generated/api'

interface StudentRecord {
    id: string
    regNo: string
    firstName: string
    lastName: string
    middleName?: string
    currentClass: string
    house: string
    gender: string
    dateOfBirth: number
    admissionSession: string
}

interface TermWithSession {
    id: string
    name: string
    sessionName: string
    isCurrent: boolean
}

interface ResultHistory {
    termResultId: string
    termId: string
    termName: string
    sessionName: string
    averageScore: number
    position?: number
    totalStudents?: number
}

export default function StudentDashboard() {
    const { user, isLoading, isAuthenticated, logout } = useAuth()
    const router = useRouter()
    const [selectedTermId, setSelectedTermId] = useState<string | null>(null)

    // Redirect if not authenticated or not student
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login')
        } else if (!isLoading && user && user.role !== 'STUDENT') {
            const dashboard = roleDashboards[user.role]
            router.push(dashboard)
        }
    }, [isLoading, isAuthenticated, user, router])

    // Fetch student record
    const studentData = useConvexQuery(api.portal.getMyStudentRecord, {})
    const student: StudentRecord | null = studentData ?? null

    // Fetch all terms
    const termsData = useConvexQuery(api.portal.getAllTermsWithSession, {})
    const terms: TermWithSession[] = termsData || []

    // Fetch result history
    const resultHistoryData = useConvexQuery(api.portal.getMyResultHistory, {})
    const resultHistory: ResultHistory[] = resultHistoryData || []

    // Set current term as default
    useEffect(() => {
        if (terms.length > 0 && !selectedTermId) {
            const currentTerm = terms.find(t => t.isCurrent)
            setSelectedTermId(currentTerm?.id || terms[0].id)
        }
    }, [terms, selectedTermId])

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    if (!user || user.role !== 'STUDENT') {
        return null
    }

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white font-serif font-bold">
                                OB
                            </div>
                            <div>
                                <h1 className="text-lg font-semibold text-neutral-900">Student Portal</h1>
                                <p className="text-sm text-neutral-500">Olive Blessed Crest Academy</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-neutral-600">{user.email}</span>
                            <button
                                onClick={() => logout()}
                                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                            >
                                Sign out
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {!student ? (
                    <div className="bg-white rounded-xl border border-neutral-200 p-6">
                        <h2 className="text-xl font-semibold text-neutral-900 mb-4">Student Record Not Found</h2>
                        <p className="text-neutral-600">
                            Your student record has not been linked to your account yet. Please contact the school administration.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Student Card */}
                        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
                            <div className="bg-primary-600 p-6 flex flex-col md:flex-row items-center gap-4 text-white md:w-full">
                                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
                                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                    </svg>
                                </div>
                                <div className="text-center md:text-left flex-1">
                                    <h2 className="text-xl font-bold">
                                        {student.firstName} {student.lastName}
                                    </h2>
                                    <p className="text-primary-100">{student.currentClass}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-primary-200">Reg Number</span>
                                        <p className="font-medium">{student.regNo}</p>
                                    </div>
                                    <div>
                                        <span className="text-primary-200">Session</span>
                                        <p className="font-medium">{student.admissionSession}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Check Results Section */}
                        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                            <h3 className="text-lg font-bold text-neutral-900 mb-4 flex items-center gap-2">
                                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                Check Results
                            </h3>

                            <div className="bg-primary-50 p-4 rounded-lg border border-primary-100 mb-6">
                                <div className="flex flex-col md:flex-row gap-4 items-end">
                                    <div className="w-full md:w-1/3">
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">Session</label>
                                        <select
                                            className="block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                                            value={selectedTermId || ''}
                                            onChange={(e) => setSelectedTermId(e.target.value)}
                                        >
                                            {terms.map((term) => (
                                                <option key={term.id} value={term.id}>
                                                    {term.sessionName} - {term.name} Term
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <button
                                        onClick={() => {
                                            if (selectedTermId) {
                                                router.push(`/student/results/${selectedTermId}`)
                                            }
                                        }}
                                        className="w-full md:w-auto px-6 py-2 bg-primary-600 text-white font-medium rounded-md shadow-sm hover:bg-primary-700 transition-colors"
                                    >
                                        Check Result
                                    </button>
                                </div>
                            </div>

                            {/* Result History */}
                            <div>
                                <h4 className="text-sm font-bold text-neutral-900 mb-3">Result History</h4>
                                {resultHistory.length === 0 ? (
                                    <p className="text-neutral-500 text-sm">No published results available yet.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {resultHistory.map((result) => (
                                            <div
                                                key={result.termResultId}
                                                className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-200"
                                            >
                                                <div>
                                                    <p className="font-bold text-neutral-900 text-sm">
                                                        {result.termName} Term {result.sessionName}
                                                    </p>
                                                    <p className="text-xs text-neutral-500">
                                                        Average: {result.averageScore.toFixed(1)}%
                                                        {result.position && ` • Position: ${result.position}/${result.totalStudents}`}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => router.push(`/student/results/${result.termId}`)}
                                                    className="text-primary-600 hover:text-primary-800 text-sm font-medium"
                                                >
                                                    View
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-white rounded-lg border border-neutral-200 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                                        <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-sm text-neutral-500">Results Available</p>
                                        <p className="text-xl font-bold text-neutral-900">{resultHistory.length}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-neutral-200 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-sm text-neutral-500">Class</p>
                                        <p className="text-xl font-bold text-neutral-900">{student.currentClass}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-neutral-200 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                                        <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-sm text-neutral-500">House</p>
                                        <p className="text-xl font-bold text-neutral-900">{student.house}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
