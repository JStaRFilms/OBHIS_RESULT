'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Gender, House, ParentRelationship } from '@/features/students/types'
import type { StudentDetail } from '@/features/students/types'
import { CLASS_OPTIONS, HOUSE_OPTIONS, RELATIONSHIP_OPTIONS } from '@/features/students/types'

interface PageProps {
    params: Promise<{ id: string }>
}

export default function StudentProfilePage({ params }: PageProps) {
    const { id } = use(params)
    const router = useRouter()

    const [student, setStudent] = useState<StudentDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [editing, setEditing] = useState(false)
    const [saving, setSaving] = useState(false)

    // Edit form state
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        middleName: '',
        dateOfBirth: '',
        gender: '' as Gender | '',
        currentClass: '',
        house: '' as House | '',
        address: '',
        bloodGroup: '',
        medicalConditions: '',
        isActive: true,
    })

    // Fetch student data
    useEffect(() => {
        const fetchStudent = async () => {
            try {
                const response = await fetch(`/api/students/${id}`)
                if (!response.ok) throw new Error('Failed to fetch student')

                const data = await response.json()
                setStudent(data)
                setFormData({
                    firstName: data.firstName,
                    lastName: data.lastName,
                    middleName: data.middleName || '',
                    dateOfBirth: new Date(data.dateOfBirth).toISOString().split('T')[0],
                    gender: data.gender,
                    currentClass: data.currentClass,
                    house: data.house,
                    address: data.address || '',
                    bloodGroup: data.bloodGroup || '',
                    medicalConditions: data.medicalConditions || '',
                    isActive: data.isActive,
                })
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred')
            } finally {
                setLoading(false)
            }
        }

        fetchStudent()
    }, [id])

    const handleSave = async () => {
        setSaving(true)
        setError(null)

        try {
            const response = await fetch(`/api/students/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    middleName: formData.middleName || null,
                    dateOfBirth: formData.dateOfBirth,
                    gender: formData.gender,
                    currentClass: formData.currentClass,
                    house: formData.house,
                    address: formData.address || null,
                    bloodGroup: formData.bloodGroup || null,
                    medicalConditions: formData.medicalConditions || null,
                    isActive: formData.isActive,
                }),
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Failed to update student')
            }

            const updated = await response.json()
            setStudent(updated)
            setEditing(false)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to deactivate this student?')) return

        try {
            const response = await fetch(`/api/students/${id}`, {
                method: 'DELETE',
            })

            if (!response.ok) throw new Error('Failed to deactivate student')

            router.push('/admin/students')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        }
    }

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
        return regNo.replace('OBHS/', 'OBHIS/').replace('/20', '/')
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                    <p className="mt-2 text-neutral-500">Loading student...</p>
                </div>
            </div>
        )
    }

    if (!student) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-neutral-500">Student not found</p>
                    <Link href="/admin/students" className="text-primary-600 hover:underline mt-2 inline-block">
                        Back to Student List
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-neutral-50">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200 h-16 flex items-center justify-between px-6 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link href="/admin/students" className="p-2 rounded-full hover:bg-neutral-100 text-neutral-500">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </Link>
                    <span className="text-xl font-serif font-bold text-neutral-900">Student Profile</span>
                </div>
                <div className="flex gap-3">
                    {editing ? (
                        <>
                            <button
                                onClick={() => setEditing(false)}
                                className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 shadow-sm disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2 bg-white border border-red-300 text-red-600 font-medium rounded-md text-sm hover:bg-red-50"
                            >
                                Deactivate
                            </button>
                            <button
                                onClick={() => setEditing(true)}
                                className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 shadow-sm"
                            >
                                Edit Profile
                            </button>
                        </>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className="p-6 md:p-8">
                <div className="max-w-4xl mx-auto">
                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
                            {error}
                        </div>
                    )}

                    {/* Profile Header Card */}
                    <div className="bg-white rounded-lg shadow-sm p-6 border border-neutral-200 mb-6">
                        <div className="flex items-start gap-6">
                            <div className={`h-20 w-20 rounded-full flex items-center justify-center font-bold text-2xl border ${getAvatarColor(student.gender)}`}>
                                {getInitials(student.firstName, student.lastName)}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3">
                                    <h1 className="text-2xl font-bold text-neutral-900">
                                        {student.firstName} {student.middleName || ''} {student.lastName}
                                    </h1>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${student.isActive
                                        ? 'bg-green-50 text-green-700 border-green-100'
                                        : 'bg-neutral-100 text-neutral-600 border-neutral-200'
                                        }`}>
                                        {student.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                <div className="mt-1 flex items-center gap-4 text-sm text-neutral-500">
                                    <span className="font-mono">{formatRegNo(student.regNo)}</span>
                                    <span>•</span>
                                    <span>{student.currentClass}</span>
                                    <span>•</span>
                                    <span>{student.gender === 'FEMALE' ? 'Female' : 'Male'}</span>
                                    <span>•</span>
                                    <span>{calculateAge(student.dateOfBirth)} years old</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Personal Information */}
                    <div className="bg-white rounded-lg shadow-sm p-6 border border-neutral-200 mb-6">
                        <h2 className="text-lg font-bold text-neutral-900 mb-4 pb-2 border-b border-neutral-100">
                            Personal Information
                        </h2>

                        {editing ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">First Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                        value={formData.firstName}
                                        onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Last Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                        value={formData.lastName}
                                        onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Middle Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                        value={formData.middleName}
                                        onChange={(e) => setFormData(prev => ({ ...prev, middleName: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                        value={formData.dateOfBirth}
                                        onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Gender</label>
                                    <select
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm bg-white"
                                        value={formData.gender}
                                        onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value as Gender }))}
                                    >
                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Class</label>
                                    <select
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm bg-white"
                                        value={formData.currentClass}
                                        onChange={(e) => setFormData(prev => ({ ...prev, currentClass: e.target.value }))}
                                    >
                                        {CLASS_OPTIONS.map(c => (
                                            <option key={c.value} value={c.value}>{c.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">House</label>
                                    <select
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm bg-white"
                                        value={formData.house}
                                        onChange={(e) => setFormData(prev => ({ ...prev, house: e.target.value as House }))}
                                    >
                                        {HOUSE_OPTIONS.map(h => (
                                            <option key={h.value} value={h.value}>{h.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Status</label>
                                    <select
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm bg-white"
                                        value={formData.isActive ? 'active' : 'inactive'}
                                        onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.value === 'active' }))}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">First Name</label>
                                    <p className="text-neutral-900">{student.firstName}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">Last Name</label>
                                    <p className="text-neutral-900">{student.lastName}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">Middle Name</label>
                                    <p className="text-neutral-900">{student.middleName || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">Date of Birth</label>
                                    <p className="text-neutral-900">{new Date(student.dateOfBirth).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">Gender</label>
                                    <p className="text-neutral-900">{student.gender === 'FEMALE' ? 'Female' : 'Male'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">Class</label>
                                    <p className="text-neutral-900">{student.currentClass}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">House</label>
                                    <p className="text-neutral-900">{student.house.charAt(0) + student.house.slice(1).toLowerCase()}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">Admission Session</label>
                                    <p className="text-neutral-900">{student.admissionSession}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Medical Information */}
                    <div className="bg-white rounded-lg shadow-sm p-6 border border-neutral-200 mb-6">
                        <h2 className="text-lg font-bold text-neutral-900 mb-4 pb-2 border-b border-neutral-100">
                            Medical Information
                        </h2>

                        {editing ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Blood Group</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                        value={formData.bloodGroup}
                                        onChange={(e) => setFormData(prev => ({ ...prev, bloodGroup: e.target.value }))}
                                        placeholder="e.g., O+, A-, B+"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Address</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                        value={formData.address}
                                        onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Medical Conditions</label>
                                    <textarea
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                        rows={3}
                                        value={formData.medicalConditions}
                                        onChange={(e) => setFormData(prev => ({ ...prev, medicalConditions: e.target.value }))}
                                        placeholder="Any medical conditions or allergies..."
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">Blood Group</label>
                                    <p className="text-neutral-900">{student.bloodGroup || '-'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">Address</label>
                                    <p className="text-neutral-900">{student.address || '-'}</p>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-neutral-500 mb-1">Medical Conditions</label>
                                    <p className="text-neutral-900">{student.medicalConditions || '-'}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Parents/Guardians */}
                    <div className="bg-white rounded-lg shadow-sm p-6 border border-neutral-200">
                        <h2 className="text-lg font-bold text-neutral-900 mb-4 pb-2 border-b border-neutral-100">
                            Parents / Guardians
                        </h2>

                        {student.parents.length === 0 ? (
                            <p className="text-neutral-500">No parents linked to this student.</p>
                        ) : (
                            <div className="space-y-4">
                                {student.parents.map((parentLink) => (
                                    <div key={parentLink.id} className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-full bg-neutral-200 flex items-center justify-center text-neutral-600 font-bold">
                                                {parentLink.name?.charAt(0) || '?'}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-neutral-900">{parentLink.name}</span>
                                                    {parentLink.isPrimary && (
                                                        <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full">
                                                            Primary
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-sm text-neutral-500">
                                                    {parentLink.relationship.charAt(0) + parentLink.relationship.slice(1).toLowerCase()}
                                                    {parentLink.phone && ` • ${parentLink.phone}`}
                                                </div>
                                                <div className="text-sm text-neutral-500">{parentLink.email}</div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            {!parentLink.isPrimary && (
                                                <button className="text-sm text-primary-600 hover:text-primary-900">
                                                    Set Primary
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}
