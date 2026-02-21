/**
 * Subject Review Page
 * Shows detailed scores for a subject/class for admin review
 */

'use client'

import { useAuth, roleDashboards } from '@/hooks/useAuth'
import { useRouter, useParams } from 'next/navigation'
import { useEffect } from 'react'

export default function SubjectReviewPage() {
    const { user, isLoading, isAuthenticated } = useAuth()
    const router = useRouter()
    const params = useParams()

    // Redirect if not authenticated or not admin
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login')
        } else if (!isLoading && user && user.role !== 'ADMIN') {
            const dashboard = roleDashboards[user.role]
            router.push(dashboard)
        }
    }, [isLoading, isAuthenticated, user, router])

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    if (!user || user.role !== 'ADMIN') {
        return null
    }

    const termId = params?.termId as string
    const className = params?.className as string
    const subjectId = params?.subjectId as string

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200 h-16 flex items-center justify-between px-6 shadow-sm">
                <div className="flex items-center gap-4">
                    <span className="text-xl font-serif font-bold text-primary-900">OBHIS RMS</span>
                    <span className="h-6 w-px bg-neutral-200"></span>
                    <nav className="flex space-x-4">
                        <a href="/admin" className="text-sm font-medium text-neutral-500 hover:text-primary-600">Dashboard</a>
                        <a href="/admin/results/review" className="text-sm font-medium text-neutral-500 hover:text-primary-600">Results Approval</a>
                        <span className="text-sm font-medium text-primary-600">Review</span>
                    </nav>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs">
                        AD
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-auto p-6 md:p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Breadcrumb */}
                    <div className="mb-6">
                        <a
                            href="/admin/results/review"
                            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Approval Queue
                        </a>
                    </div>

                    {/* Context Header */}
                    <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-6 mb-6">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-neutral-900">
                                    Subject Review
                                </h1>
                                <p className="text-neutral-500 mt-1">
                                    Term: {termId} • Class: {className} • Subject: {subjectId}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Placeholder */}
                    <div className="bg-white rounded-lg border border-neutral-200 p-8 text-center">
                        <p className="text-neutral-500">
                            Subject review functionality coming soon. This feature requires Convex backend to be fully set up.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    )
}
