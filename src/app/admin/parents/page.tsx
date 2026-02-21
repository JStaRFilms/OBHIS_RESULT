'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

interface LinkedChild {
    id: string
    regNo: string
    firstName: string
    lastName: string
    currentClass: string
    relationship: string
    isPrimary: boolean
}

interface Parent {
    id: string
    userId: string
    phone: string | null
    address: string | null
    name: string | null
    email: string | null
    isActive: boolean
    children?: LinkedChild[]
}

function ParentManagementContent() {
    const router = useRouter()
    const searchParams = useSearchParams()

    // Filter state
    const [query, setQuery] = useState(searchParams.get('query') || '')

    // Data state
    const [parents, setParents] = useState<Parent[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Modal state
    const [showModal, setShowModal] = useState(false)
    const [showChildrenModal, setShowChildrenModal] = useState(false)
    const [selectedParent, setSelectedParent] = useState<Parent | null>(null)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    })

    // Fetch parents
    const fetchParents = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            // Mock data for demo
            setParents([
                {
                    id: '1',
                    userId: 'u1',
                    phone: '+234-803-123-4567',
                    address: '12 Lagos Street, Lagos',
                    name: 'Mr. Emmanuel Adebayo',
                    email: 'emmanuel.adebayo@email.com',
                    isActive: true,
                    children: [
                        { id: 's1', regNo: 'OBHIS/2024/001', firstName: 'Tolu', lastName: 'Adebayo', currentClass: 'SS1', relationship: 'Father', isPrimary: true },
                        { id: 's2', regNo: 'OBHIS/2022/015', firstName: 'Grace', lastName: 'Adebayo', currentClass: 'SS3', relationship: 'Father', isPrimary: false },
                    ]
                },
                {
                    id: '2',
                    userId: 'u2',
                    phone: '+234-805-987-6543',
                    address: '45 Abeokuta Road, Ogun',
                    name: 'Mrs. Folake Adebayo',
                    email: 'folake.adebayo@email.com',
                    isActive: true,
                    children: [
                        { id: 's1', regNo: 'OBHIS/2024/001', firstName: 'Tolu', lastName: 'Adebayo', currentClass: 'SS1', relationship: 'Mother', isPrimary: false },
                    ]
                },
                {
                    id: '3',
                    userId: 'u3',
                    phone: '+234-809-555-1234',
                    address: null,
                    name: 'Chief Oladipo Williams',
                    email: 'oladipo.williams@email.com',
                    isActive: true,
                    children: [
                        { id: 's3', regNo: 'OBHIS/2023/008', firstName: 'Adedamola', lastName: 'Williams', currentClass: 'SS2', relationship: 'Guardian', isPrimary: true },
                    ]
                },
                {
                    id: '4',
                    userId: 'u4',
                    phone: null,
                    address: null,
                    name: 'Mr. Kunle Bakare',
                    email: 'kunle.bakare@email.com',
                    isActive: false,
                    children: []
                },
            ])
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchParents()
    }, [fetchParents])

    // Update URL params
    const updateParams = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (value) {
            params.set(key, value)
        } else {
            params.delete(key)
        }
        router.push(`/admin/parents?${params.toString()}`)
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

    // Filter parents locally for demo
    const filteredParents = parents.filter(parent => {
        if (query) {
            const searchLower = query.toLowerCase()
            return parent.name?.toLowerCase().includes(searchLower) ||
                parent.email?.toLowerCase().includes(searchLower) ||
                parent.phone?.toLowerCase().includes(searchLower)
        }
        return true
    })

    // Handle form submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        // In production, call API to create parent
        setShowModal(false)
        setFormData({ name: '', email: '', phone: '', address: '' })
        fetchParents()
    }

    // Handle view children
    const handleViewChildren = (parent: Parent) => {
        setSelectedParent(parent)
        setShowChildrenModal(true)
    }

    // Handle toggle active
    const handleToggleActive = async (parentId: string, currentStatus: boolean) => {
        setParents(parents.map(p =>
            p.id === parentId ? { ...p, isActive: !currentStatus } : p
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
                        <Link href="/admin/teachers" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Teachers
                        </Link>
                        <Link href="/admin/parents" className="text-sm font-medium text-primary-600">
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
                            <h1 className="text-2xl font-bold text-neutral-900">Parent Management</h1>
                            <p className="text-neutral-500 text-sm mt-1">
                                Manage parent accounts and link students to their guardians.
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                setFormData({ name: '', email: '', phone: '', address: '' })
                                setShowModal(true)
                            }}
                            className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 shadow-sm flex items-center"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add Parent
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
                                        placeholder="Search by name, email, or phone..."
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
                            <p className="mt-2 text-neutral-500">Loading parents...</p>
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
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Phone</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs text-center">Children</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs text-center">Status</th>
                                        <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200">
                                    {filteredParents.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">
                                                No parents found
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredParents.map((parent) => (
                                            <tr key={parent.id} className="hover:bg-neutral-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <div className="h-10 w-10 flex-shrink-0">
                                                            <div className="h-10 w-10 rounded-full flex items-center justify-center font-bold border bg-green-100 text-green-700 border-green-200">
                                                                {parent.name?.charAt(0).toUpperCase() || 'P'}
                                                            </div>
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="font-medium text-neutral-900">
                                                                {parent.name || 'No name'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-neutral-600">
                                                    {parent.email || '-'}
                                                </td>
                                                <td className="px-6 py-4 text-neutral-600">
                                                    {parent.phone || '-'}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span className={`px-2 py-1 rounded text-xs font-medium ${(parent.children?.length || 0) > 0
                                                            ? 'bg-green-50 text-green-700'
                                                            : 'bg-neutral-100 text-neutral-500'
                                                            }`}>
                                                            {parent.children?.length || 0} linked
                                                        </span>
                                                        {(parent.children?.length || 0) > 0 && (
                                                            <button
                                                                onClick={() => handleViewChildren(parent)}
                                                                className="text-primary-600 hover:text-primary-900 text-xs font-medium"
                                                            >
                                                                View
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${parent.isActive
                                                        ? 'bg-green-50 text-green-700 border-green-100'
                                                        : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                                                        }`}>
                                                        {parent.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => handleViewChildren(parent)}
                                                        className="text-primary-600 hover:text-primary-900 font-medium text-sm mr-3"
                                                    >
                                                        {parent.children && parent.children.length > 0 ? 'Manage Children' : 'Link Child'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleToggleActive(parent.id, parent.isActive)}
                                                        className={`text-sm font-medium mr-3 ${parent.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                                                    >
                                                        {parent.isActive ? 'Deactivate' : 'Activate'}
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

            {/* Add Parent Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="px-6 py-4 border-b border-neutral-200">
                            <h3 className="text-lg font-semibold text-neutral-900">
                                Add New Parent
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
                                    Phone Number
                                </label>
                                <input
                                    type="tel"
                                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">
                                    Address
                                </label>
                                <textarea
                                    className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                    rows={2}
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
                                    Create Parent
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Children Modal */}
            {showChildrenModal && selectedParent && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
                        <div className="px-6 py-4 border-b border-neutral-200">
                            <h3 className="text-lg font-semibold text-neutral-900">
                                Linked Children - {selectedParent.name}
                            </h3>
                            <p className="text-sm text-neutral-500">{selectedParent.email}</p>
                        </div>
                        <div className="p-6">
                            {selectedParent.children && selectedParent.children.length > 0 ? (
                                <div className="space-y-3">
                                    {selectedParent.children.map((child) => (
                                        <div key={child.id} className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                                            <div>
                                                <p className="font-medium text-neutral-900">
                                                    {child.firstName} {child.lastName}
                                                </p>
                                                <p className="text-sm text-neutral-500">
                                                    {child.regNo} • {child.currentClass}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                                                    {child.relationship}
                                                </span>
                                                {child.isPrimary && (
                                                    <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                                                        Primary
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-neutral-500 mb-4">No children linked to this parent yet</p>
                                    <button className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700">
                                        Link a Student
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="px-6 py-4 border-t border-neutral-200 flex justify-end gap-3">
                            <button
                                className="px-4 py-2 border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                                onClick={() => setShowChildrenModal(false)}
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

export default function ParentManagementPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        }>
            <ParentManagementContent />
        </Suspense>
    )
}
