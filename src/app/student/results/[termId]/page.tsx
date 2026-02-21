/**
 * Student Portal - Term Results
 * Shows detailed results for a specific term
 */

'use client'

import { useAuth, roleDashboards } from '@/hooks/useAuth'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useConvexQuery } from '@/lib/convex'
import { api } from '../../../../../convex/_generated/api'
import Link from 'next/link'

export default function StudentTermResultsPage() {
    const { user, isLoading, isAuthenticated, logout } = useAuth()
    const router = useRouter()
    const params = useParams()
    const termId = params.termId as string
    const [isDownloading, setIsDownloading] = useState(false)

    // Redirect if not authenticated or not student
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login')
        } else if (!isLoading && user && user.role !== 'STUDENT') {
            const dashboard = roleDashboards[user.role]
            router.push(dashboard)
        }
    }, [isLoading, isAuthenticated, user, router])

    // Fetch published results
    const results = useConvexQuery(
        api.portal.getMyPublishedResults,
        termId ? { termId: termId as any } : 'skip'
    )

    // Fetch student record
    const student = useConvexQuery(api.portal.getMyStudentRecord, {})

    // Download report card
    const handleDownloadReport = async () => {
        if (!student) return

        setIsDownloading(true)
        try {
            const response = await fetch(`/api/reports/report-card/${student.id}/${termId}`)
            if (!response.ok) throw new Error('Failed to generate report')

            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `report-card-${termId}.pdf`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)
        } catch (error) {
            console.error('Failed to download report:', error)
            alert('Failed to download report card. Please try again.')
        } finally {
            setIsDownloading(false)
        }
    }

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

    if (!results) {
        return (
            <div className="min-h-screen bg-neutral-50">
                <header className="bg-white border-b border-neutral-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Link href="/student" className="text-neutral-400 hover:text-neutral-600">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                    </svg>
                                </Link>
                                <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white font-serif font-bold">
                                    OB
                                </div>
                                <div>
                                    <h1 className="text-lg font-semibold text-neutral-900">Results</h1>
                                    <p className="text-sm text-neutral-500">Student Portal</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-sm text-neutral-600">{user.email}</span>
                                <button onClick={() => logout()} className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                                    Sign out
                                </button>
                            </div>
                        </div>
                    </div>
                </header>
                <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-12 text-center">
                        <svg className="w-16 h-16 mx-auto text-neutral-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                        </svg>
                        <h2 className="text-xl font-semibold text-neutral-900 mb-2">Results Not Available</h2>
                        <p className="text-neutral-500">Results for this term have not been published yet.</p>
                        <Link href="/student" className="mt-6 inline-block text-primary-600 hover:text-primary-700 font-medium">
                            ← Back to Dashboard
                        </Link>
                    </div>
                </main>
            </div>
        )
    }

    const { student: resultStudent, term, scores, termResult } = results

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Link href="/student" className="text-neutral-400 hover:text-neutral-600">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                </svg>
                            </Link>
                            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white font-serif font-bold">
                                OB
                            </div>
                            <div>
                                <h1 className="text-lg font-semibold text-neutral-900">
                                    {term?.name} Term Results
                                </h1>
                                <p className="text-sm text-neutral-500">{term?.session}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleDownloadReport}
                                disabled={isDownloading}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50"
                            >
                                {isDownloading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                        </svg>
                                        Download PDF
                                    </>
                                )}
                            </button>
                            <span className="text-sm text-neutral-600">{user.email}</span>
                            <button onClick={() => logout()} className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                                Sign out
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Student Info Card */}
                <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden mb-6">
                    <div className="bg-primary-600 p-6 flex flex-col md:flex-row items-center gap-6 text-white">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                            </svg>
                        </div>
                        <div className="text-center md:text-left flex-1">
                            <h2 className="text-2xl font-bold">{resultStudent?.name}</h2>
                            <p className="text-primary-100">{resultStudent?.class} • {resultStudent?.house} House</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="text-right">
                                <span className="text-primary-200">Reg Number</span>
                                <p className="font-medium">{resultStudent?.regNo}</p>
                            </div>
                            <div className="text-right">
                                <span className="text-primary-200">Term</span>
                                <p className="font-medium">{term?.name} Term</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-lg border border-neutral-200 p-4">
                        <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Total Score</span>
                        <p className="text-2xl font-bold text-neutral-900">{termResult?.totalScore || 0}</p>
                    </div>
                    <div className="bg-white rounded-lg border border-neutral-200 p-4">
                        <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Average</span>
                        <p className="text-2xl font-bold text-primary-600">{termResult?.averageScore?.toFixed(1) || 0}%</p>
                    </div>
                    <div className="bg-white rounded-lg border border-neutral-200 p-4">
                        <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Position</span>
                        <p className="text-2xl font-bold text-neutral-900">
                            {termResult?.position ? `${termResult.position}/${termResult.totalStudents}` : 'N/A'}
                        </p>
                    </div>
                    <div className="bg-white rounded-lg border border-neutral-200 p-4">
                        <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Subjects</span>
                        <p className="text-2xl font-bold text-neutral-900">{scores?.length || 0}</p>
                    </div>
                </div>

                {/* Subject Scores Table */}
                <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b border-neutral-200">
                        <h3 className="text-lg font-semibold text-neutral-900">Subject Scores</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-neutral-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Subject</th>
                                    <th className="px-3 py-3 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">CA1</th>
                                    <th className="px-3 py-3 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">CA2</th>
                                    <th className="px-3 py-3 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">CA3</th>
                                    <th className="px-3 py-3 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">Exam</th>
                                    <th className="px-3 py-3 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">Total</th>
                                    <th className="px-3 py-3 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">Grade</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200">
                                {scores?.map((score: any, index: number) => (
                                    <tr key={score.subjectId || index} className="hover:bg-neutral-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <p className="font-medium text-neutral-900">{score.subjectName}</p>
                                                <p className="text-xs text-neutral-500">{score.subjectCode}</p>
                                            </div>
                                        </td>
                                        <td className="px-3 py-4 text-center text-neutral-600">{score.ca1}</td>
                                        <td className="px-3 py-4 text-center text-neutral-600">{score.ca2}</td>
                                        <td className="px-3 py-4 text-center text-neutral-600">{score.ca3}</td>
                                        <td className="px-3 py-4 text-center text-neutral-600">{score.exam}</td>
                                        <td className="px-3 py-4 text-center font-semibold text-neutral-900">{score.total}</td>
                                        <td className="px-3 py-4 text-center">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                                                {score.grade}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Comments and Skills */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Psychomotor Skills */}
                    {termResult?.psychomotor && (
                        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Psychomotor Skills</h3>
                            <div className="space-y-3">
                                {Object.entries(termResult.psychomotor).map(([key, value]) => (
                                    <div key={key} className="flex items-center justify-between">
                                        <span className="text-sm text-neutral-600 capitalize">
                                            {key.replace(/([A-Z])/g, ' $1').trim()}
                                        </span>
                                        <span className="text-sm font-medium text-neutral-900">{value as string}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Affective Domain */}
                    {termResult?.affectiveDomain && (
                        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Affective Domain</h3>
                            <div className="space-y-3">
                                {Object.entries(termResult.affectiveDomain).map(([key, value]) => (
                                    <div key={key} className="flex items-center justify-between">
                                        <span className="text-sm text-neutral-600 capitalize">
                                            {key.replace(/([A-Z])/g, ' $1').trim()}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            {[1, 2, 3, 4, 5].map((n) => (
                                                <div
                                                    key={n}
                                                    className={`w-4 h-4 rounded-full ${n <= (value as number) ? 'bg-primary-500' : 'bg-neutral-200'
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Comments */}
                <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-6">
                    <h3 className="text-lg font-semibold text-neutral-900 mb-4">Comments</h3>
                    <div className="space-y-4">
                        {termResult?.teacherComment && (
                            <div>
                                <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Class Teacher's Comment</span>
                                <p className="mt-1 text-neutral-700">{termResult.teacherComment}</p>
                            </div>
                        )}
                        {termResult?.headTeacherComment && (
                            <div>
                                <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Head Teacher's Comment</span>
                                <p className="mt-1 text-neutral-700">{termResult.headTeacherComment}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Attendance */}
                {(termResult?.daysPresent !== undefined || termResult?.daysAbsent !== undefined) && (
                    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                        <h3 className="text-lg font-semibold text-neutral-900 mb-4">Attendance</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Days Present</span>
                                <p className="text-xl font-semibold text-neutral-900">{termResult.daysPresent || 0}</p>
                            </div>
                            <div>
                                <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Days Absent</span>
                                <p className="text-xl font-semibold text-neutral-900">{termResult.daysAbsent || 0}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Back Button */}
                <div className="mt-6">
                    <Link
                        href="/student/results"
                        className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Results History
                    </Link>
                </div>
            </main>
        </div>
    )
}