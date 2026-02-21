'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Gender, House } from '@/features/students/types'
import type { StudentListItem } from '@/features/students/types'
import { CLASS_OPTIONS, HOUSE_OPTIONS } from '@/features/students/types'

interface StudentListResponse {
    students: StudentListItem[]
    total: number
    page: number
    limit: number
    totalPages: number
}

function StudentListContent() {
    const router = useRouter()
    const searchParams = useSearchParams()

    // Filter state
    const [query, setQuery] = useState(searchParams.get('query') || '')
    const [classFilter, setClassFilter] = useState(searchParams.get('class') || '')
    const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'active')

    // Data state
    const [data, setData] = useState<StudentListResponse | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Pagination
    const page = parseInt(searchParams.get('page') || '1')

    // Fetch students
    const fetchStudents = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            const params = new URLSearchParams()
            if (query) params.set('query', query)
            if (classFilter) params.set('class', classFilter)
            if (statusFilter) params.set('status', statusFilter)
            params.set('page', page.toString())
            params.set('limit', '20')

            const response = await fetch(`/api/students?${params.toString()}`)
            if (!response.ok) throw new Error('Failed to fetch students')

            const result = await response.json()
            setData(result)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }, [query, classFilter, statusFilter, page])

    useEffect(() => {
        fetchStudents()
    }, [fetchStudents])

    // Update URL params
    const updateParams = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value) {
            params.set(key, value)
        } else {
            params.delete(key)
        }
        if (key !== 'page') {
            params.delete('page') // Reset to page 1 when filter changes
        }
        router.push(`/admin/students?${params.toString()}`)
    }

    // Handle search input with debounce
    const [searchInput, setSearchInput] = useState(query)
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchInput !== query) {
                setQuery(searchInput)
                updateParams('query', searchInput)
            }
        }, 300)
        return () => clearTimeout(timer)
    }, [searchInput])

    // Calculate age from DOB
    const calculateAge = (dob: Date | string) => {
        const today = new Date()
        const birthDate = new Date(dob)
        let age = today.getFullYear() - birthDate.getFullYear()
        const monthDiff = today.getMonth() - birthDate.getMonth()
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--
        }
        return age
    }

    // Get initials for avatar
    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
    }

    // Get avatar color based on gender
    const getAvatarColor = (gender: Gender) => {
        return gender === 'FEMALE'
            ? 'bg-primary-100 text-primary-700 border-primary-200'
            : 'bg-blue-100 text-blue-700 border-blue-200'
    }

    // Format reg number for display
    const formatRegNo = (regNo: string) => {
        // Convert OBHS/2021/01 to OBHIS/21/210 format shown in mockup
        return regNo.replace('OBHS/', 'OBHIS/').replace('/20', '/')
    }

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200 h-16 flex items-center justify-between px-6 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link href="/admin" className="text-xl font-serif font-bold text-primary-900">
                        OBHIS RMS
                    </Link>
                    <span className="h-6 w-px bg-neutral-200"></span>
                    <nav className="flex space-x-4">
                        <Link href="/admin" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Dashboard
                        </Link>
                        <span className="text-sm font-medium text-primary-600">Students</span>
                        <Link href="/admin/classes" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Classes
                        </Link>
                        <Link href="/admin/results" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Results
                        </Link>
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
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-neutral-900">Student Directory</h1>
                            <p className="text-neutral-500 text-sm mt-1">
                                Manage enrollments, profiles, and class assignments.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50 shadow-sm">
                                Export CSV
                            </button>
                            <Link
                                href="/admin/students/new"
                                className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 shadow-sm flex items-center"
                            >
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Register Student
                            </Link>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="bg-white p-4 rounded-lg border border-neutral-200 mb-6 shadow-sm">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="md:col-span-2">
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <svg className="h-5 w-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    </span>
                                    <input
                                        type="text"
                                        className="w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                        placeholder="Search by name, reg number..."
                                        value={searchInput}
                                        onChange={(e) => setSearchInput(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <select
                                    className="w-full pl-3 pr-10 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500 bg-white"
                                    value={classFilter}
                                    onChange={(e) => {
                                        setClassFilter(e.target.value)
                                        updateParams('class', e.target.value)
                                    }}
                                >
                                    <option value="">All Classes</option>
                                    <optgroup label="Junior Secondary">
                                        {CLASS_OPTIONS.filter(c => c.group === 'Junior Secondary').map(c => (
                                            <option key={c.value} value={c.value}>{c.label}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Senior Secondary">
                                        {CLASS_OPTIONS.filter(c => c.group === 'Senior Secondary').map(c => (
                                            <option key={c.value} value={c.value}>{c.label}</option>
                                        ))}
                                    </optgroup>
                                </select>
                            </div>
                            <div>
                                <select
                                    className="w-full pl-3 pr-10 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500 bg-white"
                                    value={statusFilter}
                                    onChange={(e) => {
                                        setStatusFilter(e.target.value)
                                        updateParams('status', e.target.value)
                                    }}
                                >
                                    <option value="active">Status: Active</option>
                                    <option value="inactive">Status: Inactive</option>
                                    <option value="all">Status: All</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Error State */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
                            {error}
                        </div>
                    )}

                    {/* Loading State */}
                    {loading && (
                        <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-8 text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                            <p className="mt-2 text-neutral-500">Loading students...</p>
                        </div>
                    )}

                    {/* Data Table */}
                    {!loading && data && (
                        <div className="bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-neutral-50 text-neutral-500 border-b border-neutral-200">
                                    <tr>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Student Info</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Reg Number</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Class</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Parent/Guardian</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Status</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200">
                                    {data.students.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">
                                                No students found
                                            </td>
                                        </tr>
                                    ) : (
                                        data.students.map((student) => (
                                            <tr key={student.id} className="hover:bg-neutral-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <div className="h-10 w-10 flex-shrink-0">
                                                            <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold border ${getAvatarColor(student.gender)}`}>
                                                                {getInitials(student.firstName, student.lastName)}
                                                            </div>
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="font-medium text-neutral-900">
                                                                {student.firstName} {student.middleName || ''} {student.lastName}
                                                            </div>
                                                            <div className="text-neutral-500 text-xs">
                                                                {student.gender === 'FEMALE' ? 'Female' : 'Male'} • {calculateAge(student.dateOfBirth)} Years
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-neutral-600 font-mono text-xs">
                                                    {formatRegNo(student.regNo)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="px-2 py-1 bg-neutral-100 text-neutral-700 rounded text-xs font-semibold border border-neutral-200">
                                                        {student.currentClass}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {student.primaryParent ? (
                                                        <>
                                                            <div className="text-neutral-900">{student.primaryParent.name}</div>
                                                            <div className="text-neutral-500 text-xs">{student.primaryParent.phone || 'No phone'}</div>
                                                        </>
                                                    ) : (
                                                        <span className="text-neutral-400">No parent linked</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${student.isActive
                                                        ? 'bg-green-50 text-green-700 border-green-100'
                                                        : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                                                        }`}>
                                                        {student.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link
                                                        href={`/admin/students/${student.id}`}
                                                        className="text-primary-600 hover:text-primary-900 font-medium text-sm mr-3"
                                                    >
                                                        View
                                                    </Link>
                                                    <button className="text-neutral-400 hover:text-red-600 transition-colors">
                                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>

                            {/* Pagination */}
                            {data.totalPages > 1 && (
                                <div className="bg-gray-50 px-6 py-4 border-t border-neutral-200 flex items-center justify-between">
                                    <span className="text-sm text-neutral-500">
                                        Showing <span className="font-medium">{(page - 1) * data.limit + 1}</span> to{' '}
                                        <span className="font-medium">{Math.min(page * data.limit, data.total)}</span> of{' '}
                                        <span className="font-medium">{data.total}</span> results
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            className="px-3 py-1 bg-white border border-neutral-300 rounded text-sm text-neutral-500 disabled:opacity-50"
                                            disabled={page === 1}
                                            onClick={() => updateParams('page', (page - 1).toString())}
                                        >
                                            Previous
                                        </button>
                                        <button
                                            className="px-3 py-1 bg-white border border-neutral-300 rounded text-sm text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                                            disabled={page === data.totalPages}
                                            onClick={() => updateParams('page', (page + 1).toString())}
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}

export default function StudentListPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        }>
            <StudentListContent />
        </Suspense>
    )
}
