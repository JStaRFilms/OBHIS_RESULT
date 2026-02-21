/**
 * Admin Result Approval Queue Page
 * Shows all submitted results pending approval
 */

'use client'

import { useAuth, roleDashboards } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function ApprovalQueuePage() {
    const { user, isLoading, isAuthenticated, logout } = useAuth()
    const router = useRouter()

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

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200 h-16 flex items-center justify-between px-6 shadow-sm">
                <div className="flex items-center gap-4">
                    <span className="text-xl font-serif font-bold text-primary-900">OBHIS RMS</span>
                    <span className="h-6 w-px bg-neutral-200"></span>
                    <nav className="flex space-x-4">
                        <a href="/admin" className="text-sm font-medium text-neutral-500 hover:text-primary-600">Dashboard</a>
                        <a href="/admin/results/review" className="text-sm font-medium text-primary-600">Results Approval</a>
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
                    <h1 className="text-2xl font-bold text-neutral-900 mb-8">Result Approval Board</h1>

                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-neutral-200">
                            <div className="text-neutral-500 text-xs font-bold uppercase tracking-wider mb-1">
                                Total Submissions
                            </div>
                            <div className="text-2xl font-bold text-neutral-900">--</div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-neutral-200">
                            <div className="text-green-600 text-xs font-bold uppercase tracking-wider mb-1">Approved</div>
                            <div className="text-2xl font-bold text-green-700">--</div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-neutral-200">
                            <div className="text-yellow-600 text-xs font-bold uppercase tracking-wider mb-1">Pending Review</div>
                            <div className="text-2xl font-bold text-yellow-700">--</div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-neutral-200">
                            <div className="text-neutral-400 text-xs font-bold uppercase tracking-wider mb-1">Not Submitted</div>
                            <div className="text-2xl font-bold text-neutral-500">--</div>
                        </div>
                    </div>

                    {/* Placeholder */}
                    <div className="bg-white rounded-lg border border-neutral-200 p-8 text-center">
                        <p className="text-neutral-500">
                            Result approval functionality coming soon. This feature requires Convex backend to be fully set up.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    )
}
