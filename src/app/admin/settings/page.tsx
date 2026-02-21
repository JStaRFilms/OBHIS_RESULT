'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'

interface SystemConfig {
    schoolName: string
    schoolAddress: string
    schoolEmail: string
    schoolPhone: string
    schoolMotto: string
    schoolLogo: string
    reportCardTemplate: string
}

function SettingsContent() {
    // Form state
    const [config, setConfig] = useState<SystemConfig>({
        schoolName: 'Olive Blessed Crest Academy',
        schoolAddress: 'Plot 1 Collins Street, Federal Housing Estate M',
        schoolEmail: 'obhschool@gmail.com',
        schoolPhone: '+234-803-445-8352',
        schoolMotto: 'Excellence in Education',
        schoolLogo: '',
        reportCardTemplate: 'default'
    })

    // UI state
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [activeTab, setActiveTab] = useState('school')

    // Fetch current config
    useEffect(() => {
        // In production, fetch from Convex
        // For demo, use default values
        setLoading(false)
    }, [])

    // Handle input change
    const handleChange = (field: keyof SystemConfig, value: string) => {
        setConfig({ ...config, [field]: value })
        setSaved(false)
    }

    // Handle save
    const handleSave = async () => {
        setSaving(true)

        try {
            // In production, save to Convex
            // await api.systemConfig.updateMany({ config })

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000))

            setSaved(true)
            setTimeout(() => setSaved(false), 3000)
        } catch (error) {
            console.error('Failed to save settings:', error)
        } finally {
            setSaving(false)
        }
    }

    // Handle preview report card
    const handlePreview = () => {
        // In production, navigate to preview page
        window.open('/admin/reports/preview', '_blank')
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        )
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
                        <Link href="/admin/parents" className="text-sm font-medium text-neutral-500 hover:text-primary-600">
                            Parents
                        </Link>
                        <Link href="/admin/settings" className="text-sm font-medium text-primary-600">
                            Settings
                        </Link>
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="p-6 md:p-8">
                <div className="max-w-4xl mx-auto">
                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-neutral-900">System Settings</h1>
                        <p className="text-neutral-500 text-sm mt-1">
                            Configure school information and system preferences.
                        </p>
                    </div>

                    {/* Tabs */}
                    <div className="bg-white rounded-lg border border-neutral-200 shadow-sm">
                        {/* Tab Headers */}
                        <div className="border-b border-neutral-200">
                            <nav className="flex space-x-8 px-6" aria-label="Tabs">
                                <button
                                    onClick={() => setActiveTab('school')}
                                    className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'school'
                                            ? 'border-primary-600 text-primary-600'
                                            : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                                        }`}
                                >
                                    School Information
                                </button>
                                <button
                                    onClick={() => setActiveTab('academic')}
                                    className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'academic'
                                            ? 'border-primary-600 text-primary-600'
                                            : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                                        }`}
                                >
                                    Academic Settings
                                </button>
                                <button
                                    onClick={() => setActiveTab('reports')}
                                    className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'reports'
                                            ? 'border-primary-600 text-primary-600'
                                            : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                                        }`}
                                >
                                    Report Templates
                                </button>
                            </nav>
                        </div>

                        {/* Tab Content */}
                        <div className="p-6">
                            {activeTab === 'school' && (
                                <div className="space-y-6">
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <p className="text-sm text-blue-700">
                                            <strong>Note:</strong> These details appear on report cards and throughout the system.
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            School Name
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                            value={config.schoolName}
                                            onChange={(e) => handleChange('schoolName', e.target.value)}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            School Address
                                        </label>
                                        <textarea
                                            className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                            rows={3}
                                            value={config.schoolAddress}
                                            onChange={(e) => handleChange('schoolAddress', e.target.value)}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-neutral-700 mb-1">
                                                School Email
                                            </label>
                                            <input
                                                type="email"
                                                className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                                value={config.schoolEmail}
                                                onChange={(e) => handleChange('schoolEmail', e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-neutral-700 mb-1">
                                                School Phone
                                            </label>
                                            <input
                                                type="tel"
                                                className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                                value={config.schoolPhone}
                                                onChange={(e) => handleChange('schoolPhone', e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            School Motto
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500"
                                            value={config.schoolMotto}
                                            onChange={(e) => handleChange('schoolMotto', e.target.value)}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            School Logo
                                        </label>
                                        <div className="flex items-center gap-4">
                                            {config.schoolLogo ? (
                                                <div className="relative">
                                                    <img
                                                        src={config.schoolLogo}
                                                        alt="School Logo"
                                                        className="h-20 w-20 object-contain border border-neutral-300 rounded-lg"
                                                    />
                                                    <button
                                                        onClick={() => handleChange('schoolLogo', '')}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                                    >
                                                        <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="h-20 w-20 border-2 border-dashed border-neutral-300 rounded-lg flex items-center justify-center">
                                                    <svg className="h-8 w-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                            )}
                                            <div>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    id="logo-upload"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0]
                                                        if (file) {
                                                            // In production, upload to cloud storage
                                                            // For demo, create object URL
                                                            const url = URL.createObjectURL(file)
                                                            handleChange('schoolLogo', url)
                                                        }
                                                    }}
                                                />
                                                <label
                                                    htmlFor="logo-upload"
                                                    className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50 cursor-pointer"
                                                >
                                                    Upload Logo
                                                </label>
                                                <p className="text-xs text-neutral-500 mt-1">
                                                    Recommended: 200x200px, PNG or JPG
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'academic' && (
                                <div className="space-y-6">
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <p className="text-sm text-blue-700">
                                            <strong>Note:</strong> Current session and term can be changed from the Academic Setup page.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                                            <p className="text-sm font-medium text-neutral-500">Current Session</p>
                                            <p className="text-lg font-semibold text-neutral-900 mt-1">2025/2026</p>
                                            <Link href="/admin/academic-setup" className="text-sm text-primary-600 hover:text-primary-700 mt-2 inline-block">
                                                Change in Academic Setup →
                                            </Link>
                                        </div>
                                        <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                                            <p className="text-sm font-medium text-neutral-500">Current Term</p>
                                            <p className="text-lg font-semibold text-neutral-900 mt-1">Second Term</p>
                                            <Link href="/admin/academic-setup" className="text-sm text-primary-600 hover:text-primary-700 mt-2 inline-block">
                                                Change in Academic Setup →
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-neutral-200">
                                        <h3 className="text-sm font-medium text-neutral-900 mb-4">Quick Actions</h3>
                                        <div className="flex flex-wrap gap-3">
                                            <Link
                                                href="/admin/academic-setup"
                                                className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                                            >
                                                Manage Sessions
                                            </Link>
                                            <Link
                                                href="/admin/academic-setup"
                                                className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                                            >
                                                Manage Terms
                                            </Link>
                                            <Link
                                                href="/admin/academic-setup"
                                                className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                                            >
                                                Manage Subjects
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'reports' && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-neutral-700 mb-1">
                                            Report Card Template
                                        </label>
                                        <select
                                            className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm focus:ring-primary-500 focus:border-primary-500 bg-white"
                                            value={config.reportCardTemplate}
                                            onChange={(e) => handleChange('reportCardTemplate', e.target.value)}
                                        >
                                            <option value="default">Default Template</option>
                                            <option value="detailed">Detailed Template</option>
                                            <option value="compact">Compact Template</option>
                                        </select>
                                        <p className="text-xs text-neutral-500 mt-1">
                                            Choose the layout for student report cards.
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-neutral-200">
                                        <h3 className="text-sm font-medium text-neutral-900 mb-4">Preview</h3>
                                        <button
                                            onClick={handlePreview}
                                            className="px-4 py-2 bg-white border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50 flex items-center"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                            Preview Report Card
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Save Button */}
                        <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between">
                            {saved && (
                                <div className="flex items-center text-green-600">
                                    <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span className="text-sm font-medium">Settings saved successfully!</span>
                                </div>
                            )}
                            {!saved && <div></div>}
                            <div className="flex gap-3">
                                <button
                                    onClick={handlePreview}
                                    className="px-4 py-2 border border-neutral-300 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-50"
                                >
                                    Preview Report Card
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="px-4 py-2 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 disabled:opacity-50 flex items-center"
                                >
                                    {saving ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                            Saving...
                                        </>
                                    ) : (
                                        'Save Settings'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default function SettingsPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        }>
            <SettingsContent />
        </Suspense>
    )
}
