'use client'

// Subject Review Grid - Read-only grid for reviewing submitted scores
import type { SubjectReviewStudent } from '../approval.service'
import type { SubjectScoreStatus } from '../types'

interface SubjectReviewGridProps {
    students: SubjectReviewStudent[]
    statistics: {
        studentCount: number
        averageScore: number
        highestScore: number
        lowestScore: number
        gradeDistribution: Record<string, number>
    }
}

// Calculate positions based on totals
function calculatePositions(students: SubjectReviewStudent[]): Map<string, number> {
    const sortedByTotal = [...students].sort((a, b) => b.total - a.total)
    const positionMap = new Map<string, number>()
    let currentPosition = 1
    let previousTotal: number | null = null

    sortedByTotal.forEach((student, index) => {
        if (previousTotal !== null && student.total < previousTotal) {
            currentPosition = index + 1
        }
        positionMap.set(student.studentId, currentPosition)
        previousTotal = student.total
    })

    return positionMap
}

// Get ordinal suffix for position
function getOrdinalSuffix(n: number): string {
    const s = ['th', 'st', 'nd', 'rd']
    const v = n % 100
    return n + (s[(v - 20) % 10] || s[v] || s[0])
}

export function SubjectReviewGrid({
    students,
    statistics,
}: SubjectReviewGridProps) {
    // Calculate positions
    const positionMap = calculatePositions(students)

    // Get grade color class
    const getGradeColorClass = (grade: string): string => {
        switch (grade) {
            case 'A': return 'text-green-600 font-bold'
            case 'B': return 'text-blue-600 font-bold'
            case 'C': return 'text-yellow-600 font-bold'
            case 'D': return 'text-orange-600 font-bold'
            case 'F': return 'text-red-600 font-bold'
            default: return 'text-neutral-400'
        }
    }

    // Get status badge
    const getStatusBadge = (status: SubjectScoreStatus) => {
        const statusStyles: Record<SubjectScoreStatus, string> = {
            DRAFT: 'bg-neutral-100 text-neutral-600',
            SUBMITTED: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
            APPROVED: 'bg-green-50 text-green-700 border border-green-100',
            REJECTED: 'bg-red-50 text-red-700 border border-red-100',
        }

        return (
            <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${statusStyles[status]}`}>
                {status}
            </span>
        )
    }

    // Check if score is unusual (very low or very high)
    const isUnusualScore = (total: number): { isUnusual: boolean; reason: string } => {
        if (total === 0) return { isUnusual: false, reason: '' }
        if (total < 20) return { isUnusual: true, reason: 'Very low score' }
        if (total > 95) return { isUnusual: true, reason: 'Very high score' }
        return { isUnusual: false, reason: '' }
    }

    return (
        <div className="space-y-4">
            {/* Statistics Summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                <div>
                    <div className="text-xs text-neutral-500 uppercase tracking-wider">Students</div>
                    <div className="text-xl font-bold text-neutral-900">{statistics.studentCount}</div>
                </div>
                <div>
                    <div className="text-xs text-neutral-500 uppercase tracking-wider">Average</div>
                    <div className="text-xl font-bold text-primary-700">{statistics.averageScore.toFixed(1)}%</div>
                </div>
                <div>
                    <div className="text-xs text-neutral-500 uppercase tracking-wider">Highest</div>
                    <div className="text-xl font-bold text-green-700">{statistics.highestScore}%</div>
                </div>
                <div>
                    <div className="text-xs text-neutral-500 uppercase tracking-wider">Lowest</div>
                    <div className="text-xl font-bold text-red-700">{statistics.lowestScore}%</div>
                </div>
                <div>
                    <div className="text-xs text-neutral-500 uppercase tracking-wider">Grade Distribution</div>
                    <div className="flex gap-1 mt-1">
                        {Object.entries(statistics.gradeDistribution)
                            .sort(([a], [b]) => a.localeCompare(b))
                            .map(([grade, count]) => (
                                <span
                                    key={grade}
                                    className={`px-1.5 py-0.5 text-xs rounded ${getGradeColorClass(grade)} bg-white border`}
                                    title={`${count} students`}
                                >
                                    {grade}: {count}
                                </span>
                            ))}
                    </div>
                </div>
            </div>

            {/* Score Table */}
            <div className="overflow-auto bg-white rounded-lg border border-neutral-200">
                <table className="w-full text-sm border-separate border-spacing-0">
                    <thead>
                        <tr>
                            <th className="w-12 text-center bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200">
                                SN
                            </th>
                            <th className="w-24 text-left bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200">
                                Reg No
                            </th>
                            <th className="w-64 text-left bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200">
                                Student Name
                            </th>
                            <th className="w-16 text-center bg-neutral-50 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200">
                                CA 1
                            </th>
                            <th className="w-16 text-center bg-neutral-50 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200">
                                CA 2
                            </th>
                            <th className="w-16 text-center bg-neutral-50 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200">
                                CA 3
                            </th>
                            <th className="w-16 text-center bg-neutral-50 px-2 py-2 text-xs font-bold text-neutral-700 border-r border-b border-neutral-200">
                                Exam
                            </th>
                            <th className="w-16 text-center bg-primary-50 px-2 py-2 text-xs font-bold text-primary-900 border-r border-b border-neutral-200">
                                Total
                            </th>
                            <th className="w-14 text-center bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200">
                                Grade
                            </th>
                            <th className="w-14 text-center bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-b border-neutral-200">
                                Pos
                            </th>
                        </tr>
                    </thead>
                    <tbody className="text-neutral-800">
                        {students.map((student, rowIndex) => {
                            const position = positionMap.get(student.studentId) || 0
                            const { isUnusual, reason } = isUnusualScore(student.total)

                            return (
                                <tr
                                    key={student.studentId}
                                    className={`group hover:bg-neutral-50 ${isUnusual ? 'bg-yellow-50/50' : ''}`}
                                    title={isUnusual ? reason : undefined}
                                >
                                    {/* Serial Number */}
                                    <td className="text-center text-neutral-400 text-xs px-2 py-2 border-r border-b border-neutral-200 bg-neutral-50">
                                        {rowIndex + 1}
                                    </td>

                                    {/* Registration Number */}
                                    <td className="font-mono text-xs text-neutral-500 px-2 py-2 border-r border-b border-neutral-200">
                                        {student.regNo}
                                    </td>

                                    {/* Student Name */}
                                    <td className="font-medium px-2 py-2 border-r border-b border-neutral-200">
                                        {student.lastName}, {student.firstName} {student.middleName || ''}
                                        {isUnusual && (
                                            <span className="ml-2 text-yellow-600" title={reason}>
                                                ⚠️
                                            </span>
                                        )}
                                    </td>

                                    {/* CA1 */}
                                    <td className="text-center px-2 py-2 border-r border-b border-neutral-200 bg-neutral-50/50">
                                        {student.ca1}
                                    </td>

                                    {/* CA2 */}
                                    <td className="text-center px-2 py-2 border-r border-b border-neutral-200 bg-neutral-50/50">
                                        {student.ca2}
                                    </td>

                                    {/* CA3 */}
                                    <td className="text-center px-2 py-2 border-r border-b border-neutral-200 bg-neutral-50/50">
                                        {student.ca3}
                                    </td>

                                    {/* Exam */}
                                    <td className="text-center px-2 py-2 border-r border-b border-neutral-200 bg-neutral-50/50 font-medium">
                                        {student.exam}
                                    </td>

                                    {/* Total */}
                                    <td className="text-center px-2 py-2 border-r border-b border-neutral-200 bg-primary-50 font-bold text-primary-900">
                                        {student.total}
                                    </td>

                                    {/* Grade */}
                                    <td className="text-center px-2 py-2 border-r border-b border-neutral-200">
                                        <span className={getGradeColorClass(student.grade)}>
                                            {student.grade}
                                        </span>
                                    </td>

                                    {/* Position */}
                                    <td className="text-center text-neutral-500 px-2 py-2 border-b border-neutral-200">
                                        {student.total > 0 ? getOrdinalSuffix(position) : '-'}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-xs text-neutral-500">
                <div className="flex items-center gap-1">
                    <span className="w-4 h-4 bg-yellow-50/50 border border-yellow-200 rounded"></span>
                    <span>Unusual score (very low/high)</span>
                </div>
                <div className="flex items-center gap-1">
                    <span>⚠️</span>
                    <span>Needs attention</span>
                </div>
            </div>
        </div>
    )
}
