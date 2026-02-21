/**
 * Parent Portal - Child Results Overview
 * Shows result history for a specific child
 */

'use client'

import { useAuth, roleDashboards } from '@/hooks/useAuth'
import { useRouter, useParams } from 'next/navigation'
import { useEffect } from 'react'
import { useConvexQuery } from '@/lib/convex'
import { api } from '../../../../../convex/_generated/api'
import Link from 'next/link'

export default function ChildResultsPage() {
    const { user, isLoading, isAuthenticated, logout } = useAuth()
    const router = useRouter()
    const params = useParams()
    const studentId = params.studentId as string

    // Redirect if not authenticated or not parent
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login')
        } else if (!isLoading && user && user.role !== 'PARENT') {
            const dashboard = roleDashboards[user.role]
            router.push(dashboard)
        }
    }, [isLoading, isAuthenticated, user, router])

    // Fetch result history for this child
    const resultHistory = useConvexQuery(
        api.portal.getChildResultHistory,
        studentId ? { studentId: studentId as any } : 'skip'
    )

    // Fetch all terms for reference
    const terms = useConvexQuery(api.portal.getAllTermsWithSession, {})

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    if (!user || user.role !== 'PARENT') {
        return null
    }

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Link href="/parent" className="text-neutral-400 hover:text-neutral-600">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                </svg>
                            </Link>
                            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white font-serif font-bold">
                                OB
                            </div>
                            <div>
                                <h1 className="text-lg font-semibold text-neutral-900">Results History</h1>
                                <p className="text-sm text-neutral-500">Parent Portal</p>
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
                <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                    <h2 className="text-xl font-bold text-neutral-900 mb-6">All Published Results</h2>

                    {!resultHistory || resultHistory.length === 0 ? (
                        <div className="text-center py-12">
                            <svg className="w-16 h-16 mx-auto text-neutral-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            <p className="text-neutral-500">No published results available yet.</p>
                            <p className="text-sm text-neutral-400 mt-2">Results will appear here once they are published by the school.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {resultHistory.map((result: any) => (
                                <div
                                    key={result.termResultId}
                                    className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg border border-neutral-200 hover:border-primary-300 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                                            <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="font-bold text-neutral-900">
                                                {result.termName} Term - {result.sessionName}
                                            </p>
                                            <div className="flex items-center gap-4 text-sm text-neutral-500 mt-1">
                                                <span>Average: {result.averageScore.toFixed(1)}%</span>
                                                {result.position && (
                                                    <span>Position: {result.position} of {result.totalStudents}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Link
                                            href={`/parent/results/${studentId}/${result.termId}`}
                                            className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700 transition-colors"
                                        >
                                            View Results
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Back Button */}
                <div className="mt-6">
                    <Link
                        href="/parent"
                        className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Dashboard
                    </Link>
                </div>
            </main>
        </div>
    )
}