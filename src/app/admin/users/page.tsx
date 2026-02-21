'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

type UserRole = 'ADMIN' | 'TEACHER' | 'PARENT' | 'STUDENT' | 'ALL'

interface User {
    id: string
    name: string | null
    email: string
    role: string
    isActive: boolean
}

function UserManagementContent() {
    const router = useRouter()
    const searchParams = useSearchParams()

    // Filter state
    const [query, setQuery] = useState(searchParams.get('query') || '')
    const [roleFilter, setRoleFilter] = useState<UserRole>(searchParams.get('role') as UserRole || 'ALL')

    // Data state
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Modal state
    const [showModal, setShowModal] = useState(false)
    const [editingUser, setEditingUser] = useState<User | null>(null)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'TEACHER' as UserRole,
        password: ''
    })

    // Fetch users
    const fetchUsers = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            // In production, this would use Convex directly
            // For now, we simulate with API
            const params = new URLSearchParams()
            if (query) params.set('query', query)
            if (roleFilter !== 'ALL') params.set('role', roleFilter)

            const response = await fetch(`/api/admin/users?${params.toString()}`)

            // Since we don't have actual backend, we'll use mock data
            // This demonstrates the UI pattern
            setUsers([
                { id: '1', name: 'Admin User', email: 'admin@obhis.edu', role: 'ADMIN', isActive: true },
                { id: '2', name: 'John Teacher', email: 'john@obhis.edu', role: 'TEACHER', isActive: true },
                { id: '3', name: 'Jane Parent', email: 'jane@obhis.edu', role: 'PARENT', isActive: true },
                { id: '4', name: 'Student User', email: 'student@obhis.edu', role: 'STUDENT', isActive: true },
            ])
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }, [query, roleFilter])

    useEffect(() => {
        fetchUsers()
    }, [fetchUsers])

    // Update URL params
    const updateParams = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value && value !== 'ALL') {
            params.set(key, value)
        } else {
            params.delete(key)
        }
        router.push(`/admin/users?${params.toString()}`)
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

    // Filter users locally for demo
    const filteredUsers = users.filter(user => {
        if (query) {
            const searchLower = query.toLowerCase()
            return user.name?.toLowerCase().includes(searchLower) ||
                user.email.toLowerCase().includes(searchLower)
        }
        return true
    }).filter(user => {
        if (roleFilter !== 'ALL') {
            return user.role === roleFilter
        }
        return true
    })

    // Handle form submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        // In production, call API to create/update user
        setShowModal(false)
        setEditingUser(null)
        setFormData({ name: '', email: '', role: 'TEACHER', password: '' })
        fetchUsers()
    }

    // Handle toggle active
    const handleToggleActive = async (userId: string, currentStatus: boolean) => {
        // In production, call API to update user status
        setUsers(users.map(u =>
            u.id === userId ? { ...u, isActive: !currentStatus } : u
        ))
    }

    // Get role badge color
    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'ADMIN':
                return 'bg-purple-100 text-purple-700 border-purple-200'
            case 'TEACHER':
                return 'bg-blue-100 text-blue-700 border-blue-200'
            case 'PARENT':
                return 'bg-green-100 text-green-700 border-green-200'
            case 'STUDENT':
                return 'bg-amber-100 text-amber-700 border-amber-200'
            default:
                return 'bg-neutral-100 text-neutral-700 border-neutral-200'
        }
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
                        <Link href="/admin/users" className="text-sm font-medium text-primary-600">
                            Users
                        </Link>
                        <Link href="/admin/teachers" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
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
                            <h1 className="text-2xl font-bold text-neutral-900">User Management</h1>
                            <p className="text-neutral-500 text-sm mt-1">
                                Manage system users, roles, and access control.
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                setEditingUser(null)
                                setFormData({ name: '', email: '', role: 'TEACHER', password: '' })
                                setShowModal(true)
                            }}
                            className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 shadow-sm flex items-center"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add User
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
                                        placeholder="Search by name or email..."
                                        value={searchInput}
                                        onChange={(e) => setSearchInput(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <select
                                    className="w-full pl-3 pr-10 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500 bg-white"
                                    value={roleFilter}
                                    onChange={(e) => {
                                        setRoleFilter(e.target.value as UserRole)
                                        updateParams('role', e.target.value)
                                    }}
                                >
                                    <option value="ALL">All Roles</option>
                                    <option value="ADMIN">Admin</option>
                                    <option value="TEACHER">Teacher</option>
                                    <option value="PARENT">Parent</option>
                                    <option value="STUDENT">Student</option>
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
                            <p className="mt-2 text-neutral-500">Loading users...</p>
                        </div>
                    )}

                    {/* Data Table */}
                    {!loading && (
                        <div className="bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-neutral-50 text-neutral-500 border-b border-neutral-200">
                                    <tr>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Name</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Email</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Role</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs text-center">Status</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200">
                                    {filteredUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-8 text-center text-neutral-500">
                                                No users found
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredUsers.map((user) => (
                                            <tr key={user.id} className="hover:bg-neutral-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <div className="h-10 w-10 flex-shrink-0">
                                                            <div className="h-10 w-10 rounded-full flex items-center justify-center font-bold border bg-primary-100 text-primary-700 border-primary-200">
                                                                {user.name?.charAt(0).toUpperCase() || 'U'}
                                                            </div>
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="font-medium text-neutral-900">
                                                                {user.name || 'No name'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-neutral-600">
                                                    {user.email}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded text-xs font-semibold border ${getRoleBadgeColor(user.role)}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${user.isActive
                                                        ? 'bg-green-50 text-green-700 border-green-100'
                                                        : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                                                        }`}>
                                                        {user.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => {
                                                            setEditingUser(user)
                                                            setFormData({
                                                                name: user.name || '',
                                                                email: user.email,
                                                                role: user.role as UserRole,
                                                                password: ''
                                                            })
                                                            setShowModal(true)
                                                        }}
                                                        className="text-primary-600 hover:text-primary-900 font-medium text-sm mr-3"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleToggleActive(user.id, user.isActive)}
                                                        className={`text-sm font-medium mr-3 ${user.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                                                    >
                                                        {user.isActive ? 'Deactivate' : 'Activate'}
                                                    </button>
                                                    <button className="text-neutral-400 hover:text-primary-600">
                                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                                        </svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="px-6 py-4 border-b border-neutral-200">
                            <h3 className="text-lg font-semibold text-neutral-900">
                                {editingUser ? 'Edit User' : 'Add New User'}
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
                                    Role
                                </label>
                                <select
                                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500 bg-white"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                                >
                                    <option value="ADMIN">Admin</option>
                                    <option value="TEACHER">Teacher</option>
                                    <option value="PARENT">Parent</option>
                                    <option value="STUDENT">Student</option>
                                </select>
                            </div>
                            {!editingUser && (
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        required={!editingUser}
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                </div>
                            )}
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false)
                                        setEditingUser(null)
                                    }}
                                    className="px-4 py-2 border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700"
                                >
                                    {editingUser ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default function UserManagementPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        }>
            <UserManagementContent />
        </Suspense>
    )
}
