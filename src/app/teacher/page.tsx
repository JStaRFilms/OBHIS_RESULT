/**
 * Teacher Dashboard
 * Full implementation will be in a future task
 */

'use client'

import { useAuth, roleDashboards } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function TeacherDashboard() {
    const { user, isLoading, isAuthenticated, logout } = useAuth()
    const router = useRouter()

    // Redirect if not authenticated or not teacher
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login')
        } else if (!isLoading && user && user.role !== 'TEACHER') {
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

    if (!user || user.role !== 'TEACHER') {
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
                                <h1 className="text-lg font-semibold text-neutral-900">Teacher Dashboard</h1>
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
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-xl border border-neutral-200 p-6">
                    <h2 className="text-xl font-semibold text-neutral-900 mb-4">Welcome, {user.name || 'Teacher'}!</h2>
                    <p className="text-neutral-600 mb-6">
                        This is the teacher dashboard placeholder. Full functionality will be implemented in upcoming tasks.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="bg-primary-50 rounded-lg p-4 border border-primary-100">
                            <h3 className="font-medium text-primary-900">My Classes</h3>
                            <p className="text-2xl font-bold text-primary-600">--</p>
                            <p className="text-sm text-primary-700">Coming soon</p>
                        </div>
                        <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                            <h3 className="font-medium text-blue-900">My Subjects</h3>
                            <p className="text-2xl font-bold text-blue-600">--</p>
                            <p className="text-sm text-blue-700">Coming soon</p>
                        </div>
                        <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                            <h3 className="font-medium text-amber-900">Pending Results</h3>
                            <p className="text-2xl font-bold text-amber-600">--</p>
                            <p className="text-sm text-amber-700">Coming soon</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
