'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Gender, House, ParentRelationship } from '@/features/students/types'
import { CLASS_OPTIONS, HOUSE_OPTIONS, RELATIONSHIP_OPTIONS, getSessionOptions } from '@/features/students/types'

interface FormData {
    firstName: string
    lastName: string
    middleName: string
    dateOfBirth: string
    gender: Gender | ''
    currentClass: string
    house: House | ''
    admissionSession: string
    address: string
    bloodGroup: string
    medicalConditions: string
    guardianName: string
    guardianPhone: string
    guardianEmail: string
    guardianRelationship: ParentRelationship | ''
}

const initialFormData: FormData = {
    firstName: '',
    lastName: '',
    middleName: '',
    dateOfBirth: '',
    gender: '',
    currentClass: '',
    house: '',
    admissionSession: '',
    address: '',
    bloodGroup: '',
    medicalConditions: '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    guardianRelationship: '',
}

export default function NewStudentPage() {
    const router = useRouter()
    const [formData, setFormData] = useState<FormData>(initialFormData)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

    const sessions = getSessionOptions()

    const handleChange = (field: keyof FormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        // Clear validation error for this field
        if (validationErrors[field]) {
            setValidationErrors(prev => {
                const next = { ...prev }
                delete next[field]
                return next
            })
        }
    }

    const validate = (): boolean => {
        const errors: Record<string, string> = {}

        if (!formData.firstName.trim()) errors.firstName = 'First name is required'
        if (!formData.lastName.trim()) errors.lastName = 'Last name is required'
        if (!formData.dateOfBirth) errors.dateOfBirth = 'Date of birth is required'
        if (!formData.gender) errors.gender = 'Gender is required'
        if (!formData.currentClass) errors.currentClass = 'Class is required'
        if (!formData.house) errors.house = 'House is required'
        if (!formData.admissionSession) errors.admissionSession = 'Admission session is required'

        // Guardian validation
        if (!formData.guardianName.trim()) errors.guardianName = 'Guardian name is required'
        if (!formData.guardianPhone.trim()) errors.guardianPhone = 'Phone number is required'
        if (!formData.guardianRelationship) errors.guardianRelationship = 'Relationship is required'

        setValidationErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validate()) return

        setLoading(true)
        setError(null)

        try {
            const payload = {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                middleName: formData.middleName.trim() || undefined,
                dateOfBirth: formData.dateOfBirth,
                gender: formData.gender,
                currentClass: formData.currentClass,
                house: formData.house,
                admissionSession: formData.admissionSession,
                address: formData.address.trim() || undefined,
                bloodGroup: formData.bloodGroup.trim() || undefined,
                medicalConditions: formData.medicalConditions.trim() || undefined,
                guardian: {
                    name: formData.guardianName.trim(),
                    phone: formData.guardianPhone.trim(),
                    email: formData.guardianEmail.trim() || undefined,
                    relationship: formData.guardianRelationship,
                    isPrimary: true,
                },
            }

            const response = await fetch('/api/students', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Failed to create student')
            }

            const student = await response.json()
            router.push(`/admin/students/${student.id}`)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b border-neutral-200 h-16 flex items-center justify-between px-6 shadow-sm flex-shrink-0">
                <div className="flex items-center gap-4">
                    <Link href="/admin/students" className="p-2 rounded-full hover:bg-neutral-100 text-neutral-500">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </Link>
                    <span className="text-xl font-serif font-bold text-neutral-900">New Student Registration</span>
                </div>
                <div className="flex gap-3">
                    <Link
                        href="/admin/students"
                        className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                    >
                        Cancel
                    </Link>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 shadow-sm disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save Student'}
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-auto p-6 md:p-8">
                <div className="max-w-4xl mx-auto">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
                                {error}
                            </div>
                        )}

                        {/* Section 1: Official Info */}
                        <div className="bg-white rounded-lg shadow-sm p-6 border border-neutral-200">
                            <h2 className="text-lg font-bold text-neutral-900 mb-4 pb-2 border-b border-neutral-100 flex items-center gap-2">
                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary-100 text-primary-700 text-xs font-bold">1</span>
                                Official Information
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Registration Number</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm text-neutral-500 bg-neutral-50 font-mono"
                                            value="OBHIS/26/AUTO"
                                            disabled
                                        />
                                        <span className="text-xs text-neutral-400 self-center whitespace-nowrap">Auto-generated</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                                        Class Assignment <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        className={`w-full px-3 py-2 border rounded-md text-sm bg-white ${validationErrors.currentClass ? 'border-red-300' : 'border-neutral-300'}`}
                                        value={formData.currentClass}
                                        onChange={(e) => handleChange('currentClass', e.target.value)}
                                    >
                                        <option value="">Select a class...</option>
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
                                    {validationErrors.currentClass && (
                                        <p className="text-red-500 text-xs mt-1">{validationErrors.currentClass}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                                        Admission Session <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        className={`w-full px-3 py-2 border rounded-md text-sm bg-white ${validationErrors.admissionSession ? 'border-red-300' : 'border-neutral-300'}`}
                                        value={formData.admissionSession}
                                        onChange={(e) => handleChange('admissionSession', e.target.value)}
                                    >
                                        <option value="">Select session...</option>
                                        {sessions.map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                    {validationErrors.admissionSession && (
                                        <p className="text-red-500 text-xs mt-1">{validationErrors.admissionSession}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Personal Details */}
                        <div className="bg-white rounded-lg shadow-sm p-6 border border-neutral-200">
                            <h2 className="text-lg font-bold text-neutral-900 mb-4 pb-2 border-b border-neutral-100 flex items-center gap-2">
                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary-100 text-primary-700 text-xs font-bold">2</span>
                                Personal Details
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                {/* Photo Upload Placeholder */}
                                <div className="md:col-span-3">
                                    <label className="block text-sm font-medium text-neutral-700 mb-2">Student Photo</label>
                                    <div className="border-2 border-dashed border-neutral-300 rounded-lg h-40 flex flex-col items-center justify-center text-neutral-500 hover:bg-neutral-50 hover:border-primary-400 transition-colors cursor-pointer bg-neutral-50">
                                        <svg className="w-8 h-8 mb-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className="text-xs">Click to upload</span>
                                    </div>
                                </div>

                                {/* Fields */}
                                <div className="md:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            First Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={`w-full px-3 py-2 border rounded-md text-sm ${validationErrors.firstName ? 'border-red-300' : 'border-neutral-300'}`}
                                            value={formData.firstName}
                                            onChange={(e) => handleChange('firstName', e.target.value)}
                                        />
                                        {validationErrors.firstName && (
                                            <p className="text-red-500 text-xs mt-1">{validationErrors.firstName}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            Last Name (Surname) <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={`w-full px-3 py-2 border rounded-md text-sm ${validationErrors.lastName ? 'border-red-300' : 'border-neutral-300'}`}
                                            value={formData.lastName}
                                            onChange={(e) => handleChange('lastName', e.target.value)}
                                        />
                                        {validationErrors.lastName && (
                                            <p className="text-red-500 text-xs mt-1">{validationErrors.lastName}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">Middle Name</label>
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                            value={formData.middleName}
                                            onChange={(e) => handleChange('middleName', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            Date of Birth <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            className={`w-full px-3 py-2 border rounded-md text-sm ${validationErrors.dateOfBirth ? 'border-red-300' : 'border-neutral-300'}`}
                                            value={formData.dateOfBirth}
                                            onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                                        />
                                        {validationErrors.dateOfBirth && (
                                            <p className="text-red-500 text-xs mt-1">{validationErrors.dateOfBirth}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            Gender <span className="text-red-500">*</span>
                                        </label>
                                        <div className="flex gap-4 mt-2">
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    name="gender"
                                                    className="text-primary-600 focus:ring-primary-500"
                                                    checked={formData.gender === 'MALE'}
                                                    onChange={() => handleChange('gender', 'MALE')}
                                                />
                                                <span className="ml-2 text-sm text-neutral-700">Male</span>
                                            </label>
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    name="gender"
                                                    className="text-primary-600 focus:ring-primary-500"
                                                    checked={formData.gender === 'FEMALE'}
                                                    onChange={() => handleChange('gender', 'FEMALE')}
                                                />
                                                <span className="ml-2 text-sm text-neutral-700">Female</span>
                                            </label>
                                        </div>
                                        {validationErrors.gender && (
                                            <p className="text-red-500 text-xs mt-1">{validationErrors.gender}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            House Color <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            className={`w-full px-3 py-2 border rounded-md text-sm bg-white ${validationErrors.house ? 'border-red-300' : 'border-neutral-300'}`}
                                            value={formData.house}
                                            onChange={(e) => handleChange('house', e.target.value)}
                                        >
                                            <option value="">Select House...</option>
                                            {HOUSE_OPTIONS.map(h => (
                                                <option key={h.value} value={h.value}>{h.label}</option>
                                            ))}
                                        </select>
                                        {validationErrors.house && (
                                            <p className="text-red-500 text-xs mt-1">{validationErrors.house}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Guardian Info */}
                        <div className="bg-white rounded-lg shadow-sm p-6 border border-neutral-200">
                            <h2 className="text-lg font-bold text-neutral-900 mb-4 pb-2 border-b border-neutral-100 flex items-center gap-2">
                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary-100 text-primary-700 text-xs font-bold">3</span>
                                Parent / Guardian Information
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                                        Search Existing Parent (Optional)
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            className="w-full pl-9 px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                            placeholder="Search by phone number or email..."
                                        />
                                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <svg className="h-4 w-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                            </svg>
                                        </span>
                                    </div>
                                </div>

                                <div className="md:col-span-2 my-2 border-t border-dashed border-neutral-200"></div>

                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                                        Guardian Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className={`w-full px-3 py-2 border rounded-md text-sm ${validationErrors.guardianName ? 'border-red-300' : 'border-neutral-300'}`}
                                        value={formData.guardianName}
                                        onChange={(e) => handleChange('guardianName', e.target.value)}
                                    />
                                    {validationErrors.guardianName && (
                                        <p className="text-red-500 text-xs mt-1">{validationErrors.guardianName}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                                        Phone Number <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        className={`w-full px-3 py-2 border rounded-md text-sm ${validationErrors.guardianPhone ? 'border-red-300' : 'border-neutral-300'}`}
                                        value={formData.guardianPhone}
                                        onChange={(e) => handleChange('guardianPhone', e.target.value)}
                                    />
                                    {validationErrors.guardianPhone && (
                                        <p className="text-red-500 text-xs mt-1">{validationErrors.guardianPhone}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Email Address</label>
                                    <input
                                        type="email"
                                        className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                        value={formData.guardianEmail}
                                        onChange={(e) => handleChange('guardianEmail', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                                        Role/Relationship <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        className={`w-full px-3 py-2 border rounded-md text-sm bg-white ${validationErrors.guardianRelationship ? 'border-red-300' : 'border-neutral-300'}`}
                                        value={formData.guardianRelationship}
                                        onChange={(e) => handleChange('guardianRelationship', e.target.value)}
                                    >
                                        <option value="">Select relationship...</option>
                                        {RELATIONSHIP_OPTIONS.map(r => (
                                            <option key={r.value} value={r.value}>{r.label}</option>
                                        ))}
                                    </select>
                                    {validationErrors.guardianRelationship && (
                                        <p className="text-red-500 text-xs mt-1">{validationErrors.guardianRelationship}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    )
}
