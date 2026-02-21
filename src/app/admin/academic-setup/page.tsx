'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

// Types
interface Term {
    id: string
    name: 'FIRST' | 'SECOND' | 'THIRD'
    isCurrent: boolean
    startDate: string
    endDate: string
    nextTermBegins: string | null
}

interface Session {
    id: string
    name: string
    isCurrent: boolean
    startDate: string
    endDate: string
    terms?: Term[]
}

interface Subject {
    id: string
    name: string
    code: string
    category: 'CORE' | 'ELECTIVE' | 'VOCATIONAL' | 'SPECIAL'
    isActive: boolean
}

interface GradeRange {
    id: string
    grade: string
    minScore: number
    maxScore: number
    remark: string
}

interface GradingScale {
    id: string
    name: string
    isDefault: boolean
    ranges: GradeRange[]
}

interface ClassInfo {
    name: string
    studentCount: number
}

// Term display names
const TERM_NAMES: Record<string, string> = {
    FIRST: 'First Term',
    SECOND: 'Second Term',
    THIRD: 'Third Term',
}

// Subject category display names
const CATEGORY_NAMES: Record<string, string> = {
    CORE: 'General',
    ELECTIVE: 'Elective',
    VOCATIONAL: 'Vocational',
    SPECIAL: 'Special',
}

// Grade colors
const GRADE_COLORS: Record<string, string> = {
    A: 'text-green-700',
    B: 'text-primary-700',
    C: 'text-primary-600',
    D: 'text-yellow-600',
    F: 'text-red-600',
}

export default function AcademicSetupPage() {
    const [currentSession, setCurrentSession] = useState<Session | null>(null)
    const [currentTerm, setCurrentTerm] = useState<Term | null>(null)
    const [subjects, setSubjects] = useState<Subject[]>([])
    const [gradingScale, setGradingScale] = useState<GradingScale | null>(null)
    const [classes, setClasses] = useState<ClassInfo[]>([])
    const [loading, setLoading] = useState(true)
    const [nextTermDate, setNextTermDate] = useState('')

    // Fetch all data on mount
    useEffect(() => {
        async function fetchData() {
            try {
                // Fetch current session
                const sessionRes = await fetch('/api/sessions')
                const sessions: Session[] = await sessionRes.json()
                const current = sessions.find((s) => s.isCurrent)
                setCurrentSession(current || null)

                // Find current term
                if (current?.terms) {
                    const term = current.terms.find((t) => t.isCurrent)
                    setCurrentTerm(term || null)
                    if (term?.nextTermBegins) {
                        setNextTermDate(term.nextTermBegins.split('T')[0])
                    }
                }

                // Fetch subjects
                const subjectsRes = await fetch('/api/subjects')
                const subjectsData: Subject[] = await subjectsRes.json()
                setSubjects(subjectsData.filter((s) => s.isActive))

                // Fetch grading scale
                const scaleRes = await fetch('/api/grading-scales?initDefault=true')
                const scaleData: GradingScale = await scaleRes.json()
                setGradingScale(scaleData)

                // Fetch classes (from students)
                const classesRes = await fetch('/api/students')
                const studentsData = await classesRes.json()

                // Group students by class
                const classMap = new Map<string, number>()
                studentsData.forEach((student: { currentClass: string }) => {
                    const count = classMap.get(student.currentClass) || 0
                    classMap.set(student.currentClass, count + 1)
                })

                const classList: ClassInfo[] = Array.from(classMap.entries())
                    .map(([name, studentCount]) => ({ name, studentCount }))
                    .sort((a, b) => a.name.localeCompare(b.name))

                setClasses(classList)
            } catch (error) {
                console.error('Error fetching data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    // Handle next term date update
    const handleNextTermUpdate = async () => {
        if (!currentTerm) return

        try {
            await fetch(`/api/terms/${currentTerm.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nextTermBegins: new Date(nextTermDate) }),
            })
        } catch (error) {
            console.error('Error updating next term date:', error)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-neutral-500">Loading...</div>
            </div>
        )
    }

    return (
        <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-bold text-neutral-900 mb-8">Academic Configuration</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Session & Term Card */}
                <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-neutral-100">
                        <h2 className="text-lg font-bold text-neutral-900">Current Session</h2>
                        <Link href="/admin/sessions" className="text-primary-600 text-sm font-medium hover:underline">
                            Edit
                        </Link>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <span className="block text-xs uppercase text-neutral-500 font-bold tracking-wider mb-1">
                                Active Session
                            </span>
                            <div className="font-bold text-2xl text-primary-700">
                                {currentSession?.name || 'Not Set'}
                            </div>
                        </div>
                        <div>
                            <span className="block text-xs uppercase text-neutral-500 font-bold tracking-wider mb-1">
                                Active Term
                            </span>
                            <div className="font-bold text-xl text-neutral-900">
                                {currentTerm ? TERM_NAMES[currentTerm.name] : 'Not Set'}
                            </div>
                        </div>
                        <div className="pt-4 border-t border-neutral-100">
                            <span className="block text-xs text-neutral-500 mb-2">Next Term Begins:</span>
                            <input
                                type="date"
                                className="w-full px-3 py-2 border border-neutral-300 rounded-md text-sm"
                                value={nextTermDate}
                                onChange={(e) => setNextTermDate(e.target.value)}
                                onBlur={handleNextTermUpdate}
                            />
                        </div>
                        <Link
                            href="/admin/sessions"
                            className="block w-full mt-2 px-4 py-2 bg-neutral-100 text-neutral-700 font-medium rounded-md text-sm hover:bg-neutral-200 border border-neutral-200 text-center"
                        >
                            Start New Term
                        </Link>
                    </div>
                </div>

                {/* Classes Card */}
                <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-neutral-100">
                        <h2 className="text-lg font-bold text-neutral-900">Classes</h2>
                        <Link href="/admin/students" className="text-primary-600 text-sm font-medium hover:underline">
                            + Add Class
                        </Link>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {classes.length === 0 ? (
                            <div className="text-neutral-500 text-sm py-4 text-center">No classes found</div>
                        ) : (
                            classes.map((cls) => (
                                <div
                                    key={cls.name}
                                    className="flex items-center justify-between p-2 hover:bg-neutral-50 rounded border border-transparent hover:border-neutral-100"
                                >
                                    <span className="text-sm font-medium text-neutral-900">{cls.name}</span>
                                    <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-full">
                                        {cls.studentCount} Student{cls.studentCount !== 1 ? 's' : ''}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Grading Scheme Card */}
                <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-neutral-100">
                        <h2 className="text-lg font-bold text-neutral-900">Grading Scheme</h2>
                        <Link href="/admin/grading-scales" className="text-primary-600 text-sm font-medium hover:underline">
                            Edit
                        </Link>
                    </div>
                    <table className="w-full text-xs text-left">
                        <thead>
                            <tr className="text-neutral-500 border-b border-neutral-100">
                                <th className="py-2">Range</th>
                                <th className="py-2">Grade</th>
                                <th className="py-2">Remark</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-50">
                            {gradingScale?.ranges.map((range) => (
                                <tr key={range.id}>
                                    <td className="py-2">
                                        {range.minScore} - {range.maxScore}
                                    </td>
                                    <td className={`font-bold ${GRADE_COLORS[range.grade] || 'text-neutral-900'}`}>
                                        {range.grade}
                                    </td>
                                    <td>{range.remark}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="mt-4 pt-4 border-t border-neutral-100">
                        <h4 className="text-xs font-bold text-neutral-900 mb-2">Assessment Weights</h4>
                        <div className="flex gap-2 text-xs text-neutral-600">
                            <span className="bg-neutral-100 px-2 py-1 rounded">CA: 60%</span>
                            <span className="bg-neutral-100 px-2 py-1 rounded">Exam: 40%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Subjects Section */}
            <div className="mt-8 bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-neutral-900">Subject Management</h2>
                    <Link
                        href="/admin/subjects"
                        className="px-3 py-1.5 bg-primary-600 text-white font-medium rounded-md text-sm hover:bg-primary-700 text-xs"
                    >
                        + Add Subject
                    </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {subjects.map((subject) => (
                        <Link
                            key={subject.id}
                            href={`/admin/subjects/${subject.id}`}
                            className="p-3 border border-neutral-200 rounded-md hover:border-primary-300 transition-colors cursor-pointer group"
                        >
                            <div className="font-bold text-neutral-900 text-sm">{subject.name}</div>
                            <div className="text-xs text-neutral-500 mt-1">{CATEGORY_NAMES[subject.category]}</div>
                        </Link>
                    ))}
                </div>
                {subjects.length === 0 && (
                    <div className="text-center py-8 text-neutral-500">
                        No subjects found.{' '}
                        <Link href="/admin/subjects" className="text-primary-600 hover:underline">
                            Add subjects
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}
