/**
 * Parent Dashboard
 * FR-034: Parent portal for viewing children's results
 */

'use client'

import { useAuth, roleDashboards } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useConvexQuery } from '@/lib/convex'
import { api } from '../../../convex/_generated/api'

interface Child {
    id: string
    regNo: string
    firstName: string
    lastName: string
    middleName?: string
    currentClass: string
    house: string
    gender: string
    relationship: string
    isPrimary: boolean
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

export default function ParentDashboard() {
    const { user, isLoading, isAuthenticated, logout } = useAuth()
    const router = useRouter()
    const [selectedChildId, setSelectedChildId] = useState<string | null>(null)
    const [selectedTermId, setSelectedTermId] = useState<string | null>(null)

    // Redirect if not authenticated or not parent
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login')
        } else if (!isLoading && user && user.role !== 'PARENT') {
            const dashboard = roleDashboards[user.role]
            router.push(dashboard)
        }
    }, [isLoading, isAuthenticated, user, router])

    // Fetch children
    const childrenData = useConvexQuery(api.portal.getMyChildren, {})
    const children: Child[] = childrenData || []

    // Fetch all terms
    const termsData = useConvexQuery(api.portal.getAllTermsWithSession, {})
    const terms: TermWithSession[] = termsData || []

    // Fetch result history for selected child
    const resultHistoryData = useConvexQuery(
        api.portal.getChildResultHistory,
        selectedChildId ? { studentId: selectedChildId as any } : 'skip'
    )
    const resultHistory: ResultHistory[] = resultHistoryData || []

    // Set first child as default
    useEffect(() => {
        if (children.length > 0 && !selectedChildId) {
            setSelectedChildId(children[0].id)
        }
    }, [children, selectedChildId])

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

    if (!user || user.role !== 'PARENT') {
        return null
    }

    const selectedChild = children.find(c => c.id === selectedChildId)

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
                                <h1 className="text-lg font-semibold text-neutral-900">Parent Portal</h1>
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
                {children.length === 0 ? (
                    <div className="bg-white rounded-xl border border-neutral-200 p-6">
                        <h2 className="text-xl font-semibold text-neutral-900 mb-4">No Children Linked</h2>
                        <p className="text-neutral-600">
                            No children are currently linked to your account. Please contact the school administration.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Children Selector */}
                        <div className="bg-white rounded-xl border border-neutral-200 p-6">
                            <h2 className="text-lg font-semibold text-neutral-900 mb-4">My Children</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {children.map((child) => (
                                    <button
                                        key={child.id}
                                        onClick={() => setSelectedChildId(child.id)}
                                        className={`p-4 rounded-lg border-2 text-left transition-all ${selectedChildId === child.id
                                            ? 'border-primary-500 bg-primary-50'
                                            : 'border-neutral-200 hover:border-primary-300'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${child.gender === 'MALE' ? 'bg-blue-500' : 'bg-pink-500'
                                                }`}>
                                                {child.firstName[0]}{child.lastName[0]}
                                            </div>
                                            <div>
                                                <p className="font-medium text-neutral-900">
                                                    {child.firstName} {child.lastName}
                                                </p>
                                                <p className="text-sm text-neutral-500">{child.currentClass}</p>
                                            </div>
                                        </div>
                                        <div className="mt-2 flex items-center gap-2">
                                            <span className="text-xs bg-neutral-100 px-2 py-0.5 rounded">
                                                {child.relationship}
                                            </span>
                                            {child.isPrimary && (
                                                <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">
                                                    Primary
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Selected Child Details */}
                        {selectedChild && (
                            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
                                <div className="bg-primary-600 p-6 flex flex-col md:flex-row items-center gap-4 text-white">
                                    <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
                                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                        </svg>
                                    </div>
                                    <div className="text-center md:text-left">
                                        <h2 className="text-xl font-bold">
                                            {selectedChild.firstName} {selectedChild.lastName}
                                        </h2>
                                        <p className="text-primary-100">{selectedChild.currentClass}</p>
                                    </div>
                                    <div className="md:ml-auto grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="text-primary-200">Reg Number</span>
                                            <p className="font-medium">{selectedChild.regNo}</p>
                                        </div>
                                        <div>
                                            <span className="text-primary-200">House</span>
                                            <p className="font-medium">{selectedChild.house}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Check Results Section */}
                        {selectedChild && (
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
                                                if (selectedChildId && selectedTermId) {
                                                    router.push(`/parent/results/${selectedChildId}/${selectedTermId}`)
                                                }
                                            }}
                                            className="w-full md:w-auto px-6 py-2 bg-primary-600 text-white font-medium rounded-md shadow-sm hover:bg-primary-700 transition-colors"
                                        >
                                            View Results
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
                                                        onClick={() => router.push(`/parent/results/${selectedChildId}/${result.termId}`)}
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
                        )}
                    </div>
                )}
            </main>
        </div>
    )
}
