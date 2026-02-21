'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

interface Teacher {
    id: string
    userId: string
    staffId: string
    department: string | null
    name: string | null
    email: string | null
    isActive: boolean
}

interface SubjectAssignment {
    id: string
    subjectId: string
    subject: { id: string; name: string; code: string } | null
    classes: string[]
}

function TeacherManagementContent() {
    const router = useRouter()
    const searchParams = useSearchParams()

    // Filter state
    const [query, setQuery] = useState(searchParams.get('query') || '')

    // Data state
    const [teachers, setTeachers] = useState<Teacher[]>([])
    const [assignments, setAssignments] = useState<Record<string, SubjectAssignment[]>>({})
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Modal state
    const [showModal, setShowModal] = useState(false)
    const [showAssignmentModal, setShowAssignmentModal] = useState(false)
    const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        staffId: '',
        department: ''
    })

    // Fetch teachers
    const fetchTeachers = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            // Mock data for demo
            setTeachers([
                {
                    id: '1',
                    userId: 'u1',
                    staffId: 'STF001',
                    department: 'Science',
                    name: 'Mr. John Adeyemi',
                    email: 'john.adeyemi@obhis.edu',
                    isActive: true
                },
                {
                    id: '2',
                    userId: 'u2',
                    staffId: 'STF002',
                    department: 'Arts',
                    name: 'Mrs. Sarah Johnson',
                    email: 'sarah.johnson@obhis.edu',
                    isActive: true
                },
                {
                    id: '3',
                    userId: 'u3',
                    staffId: 'STF003',
                    department: 'Commerce',
                    name: 'Mr. David Okonkwo',
                    email: 'david.okonkwo@obhis.edu',
                    isActive: true
                },
            ])

            // Mock assignments
            setAssignments({
                '1': [
                    { id: 'a1', subjectId: 's1', subject: { id: 's1', name: 'Mathematics', code: 'MATH' }, classes: ['SS1', 'SS2', 'SS3'] },
                    { id: 'a2', subjectId: 's2', subject: { id: 's2', name: 'Further Mathematics', code: 'FM' }, classes: ['SS2', 'SS3'] },
                ],
                '2': [
                    { id: 'a3', subjectId: 's3', subject: { id: 's3', name: 'English Language', code: 'ENG' }, classes: ['SS1', 'SS2'] },
                ],
                '3': [
                    { id: 'a4', subjectId: 's4', subject: { id: 's4', name: 'Commerce', code: 'COMM' }, classes: ['SS1', 'SS2', 'SS3'] },
                    { id: 'a5', subjectId: 's5', subject: { id: 's5', name: 'Account', code: 'ACC' }, classes: ['SS2', 'SS3'] },
                ],
            })
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchTeachers()
    }, [fetchTeachers])

    // Update URL params
    const updateParams = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value) {
            params.set(key, value)
        } else {
            params.delete(key)
        }
        router.push(`/admin/teachers?${params.toString()}`)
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

    // Filter teachers locally for demo
    const filteredTeachers = teachers.filter(teacher => {
        if (query) {
            const searchLower = query.toLowerCase()
            return teacher.name?.toLowerCase().includes(searchLower) ||
                teacher.email?.toLowerCase().includes(searchLower) ||
                teacher.staffId.toLowerCase().includes(searchLower)
        }
        return true
    })

    // Handle form submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        // In production, call API to create teacher
        setShowModal(false)
        setFormData({ name: '', email: '', staffId: '', department: '' })
        fetchTeachers()
    }

    // Handle view assignments
    const handleViewAssignments = (teacher: Teacher) => {
        setSelectedTeacher(teacher)
        setShowAssignmentModal(true)
    }

    // Handle toggle active
    const handleToggleActive = async (teacherId: string, currentStatus: boolean) => {
        setTeachers(teachers.map(t =>
            t.id === teacherId ? { ...t, isActive: !currentStatus } : t
        ))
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
                        <Link href="/admin/users" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Users
                        </Link>
                        <Link href="/admin/teachers" className="text-sm font-medium text-primary-600">
                            Teachers
                        </Link>
                        <Link href="/admin/parents" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Parents
                        </Link>
                    </nav>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/admin/settings" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                        Settings
                    </Link>
                </div>
            </header>

            {/* Main Content */}
            <main className="p-6 md:p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Page Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-neutral-900">Teacher Management</h1>
                            <p className="text-neutral-500 text-sm mt-1">
                                Manage teacher profiles, staff assignments, and subject allocations.
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                setFormData({ name: '', email: '', staffId: '', department: '' })
                                setShowModal(true)
                            }}
                            className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 shadow-sm flex items-center"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Teacher
                        </button>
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
                                        placeholder="Search by name, email, or staff ID..."
                                        value={searchInput}
                                        onChange={(e) => setSearchInput(e.target.value)}
                                    />
                                </div>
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
                            <p className="mt-2 text-neutral-500">Loading teachers...</p>
                        </div>
                    )}

                    {/* Data Grid */}
                    {!loading && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredTeachers.length === 0 ? (
                                <div className="col-span-full bg-white rounded-lg border border-neutral-200 shadow-sm p-8 text-center text-neutral-500">
                                    No teachers found
                                </div>
                            ) : (
                                filteredTeachers.map((teacher) => (
                                    <div key={teacher.id} className="bg-white rounded-lg border border-neutral-200 shadow-sm p-6 hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center">
                                                <div className="h-12 w-12 rounded-full flex items-center justify-center font-bold border bg-blue-100 text-blue-700 border-blue-200">
                                                    {teacher.name?.charAt(0).toUpperCase() || 'T'}
                                                </div>
                                                <div className="ml-4">
                                                    <h3 className="font-semibold text-neutral-900">{teacher.name}</h3>
                                                    <p className="text-sm text-neutral-500">{teacher.staffId}</p>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${teacher.isActive
                                                ? 'bg-green-50 text-green-700 border-green-100'
                                                : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                                                }`}>
                                                {teacher.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>

                                        <div className="space-y-2 mb-4">
                                            <div className="flex items-center text-sm text-neutral-600">
                                                <svg className="h-4 w-4 mr-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                </svg>
                                                {teacher.email}
                                            </div>
                                            <div className="flex items-center text-sm text-neutral-600">
                                                <svg className="h-4 w-4 mr-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                </svg>
                                                {teacher.department || 'No department'}
                                            </div>
                                        </div>

                                        {/* Subject Assignments */}
                                        <div className="mb-4">
                                            <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">Subjects</p>
                                            <div className="flex flex-wrap gap-1">
                                                {assignments[teacher.id]?.map((assignment) => (
                                                    <span key={assignment.id} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs border border-blue-100">
                                                        {assignment.subject?.name}
                                                    </span>
                                                )) || <span className="text-xs text-neutral-400">No assignments</span>}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 pt-4 border-t border-neutral-200">
                                            <button
                                                onClick={() => handleViewAssignments(teacher)}
                                                className="flex-1 px-3 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-md hover:bg-primary-100 border border-primary-200"
                                            >
                                                Assignments
                                            </button>
                                            <button
                                                onClick={() => handleToggleActive(teacher.id, teacher.isActive)}
                                                className={`px-3 py-2 text-sm font-medium rounded-md border ${teacher.isActive
                                                    ? 'text-red-600 bg-red-50 border-red-200 hover:bg-red-100'
                                                    : 'text-green-600 bg-green-50 border-green-200 hover:bg-green-100'
                                                    }`}
                                            >
                                                {teacher.isActive ? 'Deactivate' : 'Activate'}
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </main>

            {/* Add Teacher Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="px-6 py-4 border-b border-neutral-200">
                            <h3 className="text-lg font-semibold text-neutral-900">
                                Add New Teacher
                            </h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    required
                                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">
                                    Staff ID
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                    value={formData.staffId}
                                    onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">
                                    Department
                                </label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700"
                                >
                                    Create Teacher
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Assignments Modal */}
            {showAssignmentModal && selectedTeacher && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
                        <div className="px-6 py-4 border-b border-neutral-200">
                            <h3 className="text-lg font-semibold text-neutral-900">
                                Subject Assignments - {selectedTeacher.name}
                            </h3>
                            <p className="text-sm text-neutral-500">Staff ID: {selectedTeacher.staffId}</p>
                        </div>
                        <div className="p-6">
                            {assignments[selectedTeacher.id]?.length ? (
                                <div className="space-y-3">
                                    {assignments[selectedTeacher.id].map((assignment) => (
                                        <div key={assignment.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                                            <div>
                                                <p className="font-medium text-neutral-900">{assignment.subject?.name}</p>
                                                <p className="text-sm text-neutral-500">{assignment.subject?.code}</p>
                                            </div>
                                            <div className="flex flex-wrap gap-1 justify-end">
                                                {assignment.classes.map((cls) => (
                                                    <span key={cls} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                                                        {cls}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-neutral-500 text-center py-4">No subject assignments yet</p>
                            )}
                        </div>
                        <div className="px-6 py-4 border-t border-neutral-200 flex justify-end">
                            <button
                                onClick={() => {
                                    setShowAssignmentModal(false)
                                    setSelectedTeacher(null)
                                }}
                                className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default function TeacherManagementPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        }>
            <TeacherManagementContent />
        </Suspense>
    )
}
