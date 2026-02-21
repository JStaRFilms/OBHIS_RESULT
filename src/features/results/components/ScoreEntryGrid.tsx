'use client'

// Score Entry Grid - Spreadsheet-style component for entering scores
import { useState, useCallback, useRef, KeyboardEvent, ChangeEvent } from 'react'
import type { StudentScoreRow, SubjectScoreStatus } from '../types'
import { calculateTotal, calculateGradeDefault, getOrdinalSuffix } from '../calculations'

interface ScoreEntryGridProps {
    students: StudentScoreRow[]
    subject: {
        id: string
        name: string
        code: string
        ca1MaxScore: number
        ca2MaxScore: number
        ca3MaxScore: number
        examMaxScore: number
    }
    onScoreChange: (studentId: string, field: string, value: number) => void
    readOnly?: boolean
}

interface ScoreRow extends StudentScoreRow {
    calculatedTotal: number
    calculatedGrade: string
}

export function ScoreEntryGrid({
    students,
    subject,
    onScoreChange,
    readOnly = false
}: ScoreEntryGridProps) {
    const [activeCell, setActiveCell] = useState<{ row: number; col: number } | null>(null)
    const tableRef = useRef<HTMLTableElement>(null)

    // Calculate derived values for each student
    const rows: ScoreRow[] = students.map((student) => {
        const calculatedTotal = calculateTotal(student.ca1, student.ca2, student.ca3, student.exam)
        const calculatedGrade = student.grade || calculateGradeDefault(calculatedTotal)
        return {
            ...student,
            calculatedTotal,
            calculatedGrade,
        }
    })

    // Calculate positions based on totals
    const sortedByTotal = [...rows].sort((a, b) => b.calculatedTotal - a.calculatedTotal)
    const positionMap = new Map<string, number>()
    let currentPosition = 1
    let previousTotal: number | null = null

    sortedByTotal.forEach((row, index) => {
        if (previousTotal !== null && row.calculatedTotal < previousTotal) {
            currentPosition = index + 1
        }
        positionMap.set(row.studentId, currentPosition)
        previousTotal = row.calculatedTotal
    })

    // Handle keyboard navigation
    const handleKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>, row: number, col: number) => {
        const totalRows = rows.length
        const totalCols = 4 // CA1, CA2, CA3, Exam

        switch (e.key) {
            case 'Tab':
                e.preventDefault()
                if (e.shiftKey) {
                    // Move left, wrap to previous row if at start
                    if (col > 0) {
                        setActiveCell({ row, col: col - 1 })
                    } else if (row > 0) {
                        setActiveCell({ row: row - 1, col: totalCols - 1 })
                    }
                } else {
                    // Move right, wrap to next row if at end
                    if (col < totalCols - 1) {
                        setActiveCell({ row, col: col + 1 })
                    } else if (row < totalRows - 1) {
                        setActiveCell({ row: row + 1, col: 0 })
                    }
                }
                break
            case 'Enter':
                e.preventDefault()
                // Move down
                if (row < totalRows - 1) {
                    setActiveCell({ row: row + 1, col })
                }
                break
            case 'ArrowUp':
                e.preventDefault()
                if (row > 0) {
                    setActiveCell({ row: row - 1, col })
                }
                break
            case 'ArrowDown':
                e.preventDefault()
                if (row < totalRows - 1) {
                    setActiveCell({ row: row + 1, col })
                }
                break
            case 'ArrowLeft':
                if (col > 0) {
                    setActiveCell({ row, col: col - 1 })
                }
                break
            case 'ArrowRight':
                if (col < totalCols - 1) {
                    setActiveCell({ row, col: col + 1 })
                }
                break
        }
    }, [rows.length])

    // Handle score input change
    const handleScoreChange = useCallback((
        e: ChangeEvent<HTMLInputElement>,
        studentId: string,
        field: string,
        maxValue: number
    ) => {
        const value = e.target.value === '' ? 0 : parseInt(e.target.value, 10)

        if (isNaN(value)) return

        // Clamp value to valid range
        const clampedValue = Math.max(0, Math.min(maxValue, value))
        onScoreChange(studentId, field, clampedValue)
    }, [onScoreChange])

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
    const getStatusBadge = (status: SubjectScoreStatus | null) => {
        if (!status) return null

        const statusStyles: Record<SubjectScoreStatus, string> = {
            DRAFT: 'bg-neutral-100 text-neutral-600',
            SUBMITTED: 'bg-blue-100 text-blue-600',
            APPROVED: 'bg-green-100 text-green-600',
            REJECTED: 'bg-red-100 text-red-600',
        }

        return (
            <span className={`px-2 py-0.5 text-xs rounded-full ${statusStyles[status]}`}>
                {status}
            </span>
        )
    }

    return (
        <div className="flex-1 overflow-auto bg-white">
            <table
                ref={tableRef}
                className="w-full text-sm border-separate border-spacing-0"
            >
                <thead>
                    <tr>
                        <th className="w-12 text-center bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200 sticky top-0 z-10">
                            SN
                        </th>
                        <th className="w-24 text-left bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200 sticky top-0 z-10">
                            Reg No
                        </th>
                        <th className="w-64 text-left bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200 sticky top-0 z-20 left-0 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                            Student Name
                        </th>
                        <th className="w-20 text-center text-neutral-700 bg-neutral-50 px-2 py-2 text-xs font-semibold border-r border-b border-neutral-200 border-l border-primary-200 sticky top-0 z-10">
                            CA 1 <span className="block text-[10px] text-neutral-400 font-normal">({subject.ca1MaxScore})</span>
                        </th>
                        <th className="w-20 text-center text-neutral-700 bg-neutral-50 px-2 py-2 text-xs font-semibold border-r border-b border-neutral-200 sticky top-0 z-10">
                            CA 2 <span className="block text-[10px] text-neutral-400 font-normal">({subject.ca2MaxScore})</span>
                        </th>
                        <th className="w-20 text-center text-neutral-700 bg-neutral-50 px-2 py-2 text-xs font-semibold border-r border-b border-neutral-200 sticky top-0 z-10">
                            CA 3 <span className="block text-[10px] text-neutral-400 font-normal">({subject.ca3MaxScore})</span>
                        </th>
                        <th className="w-20 text-center text-neutral-900 bg-neutral-50 px-2 py-2 text-xs font-bold border-r border-b border-neutral-200 border-r border-primary-200 sticky top-0 z-10">
                            Exam <span className="block text-[10px] text-neutral-400 font-normal">({subject.examMaxScore})</span>
                        </th>
                        <th className="w-20 text-center bg-primary-50 px-2 py-2 text-xs font-bold text-primary-900 border-r border-b border-neutral-200 sticky top-0 z-10">
                            Total <span className="block text-[10px] text-primary-400 font-normal">(100)</span>
                        </th>
                        <th className="w-20 text-center bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-r border-b border-neutral-200 sticky top-0 z-10">
                            Grade
                        </th>
                        <th className="w-16 text-center bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-600 border-b border-neutral-200 sticky top-0 z-10">
                            Pos
                        </th>
                    </tr>
                </thead>
                <tbody className="text-neutral-800">
                    {rows.map((student, rowIndex) => {
                        const isActive = activeCell?.row === rowIndex
                        const position = positionMap.get(student.studentId) || 0

                        return (
                            <tr
                                key={student.studentId}
                                className={`group hover:bg-neutral-50 ${isActive ? 'ring-2 ring-primary-500 z-10 relative' : ''}`}
                            >
                                {/* Serial Number */}
                                <td className={`text-center text-neutral-400 text-xs p-0 border-r border-b border-neutral-200 h-10 ${isActive ? 'bg-primary-50' : 'bg-neutral-50'}`}>
                                    {rowIndex + 1}
                                </td>

                                {/* Registration Number */}
                                <td className={`font-mono text-xs text-neutral-500 px-2 p-0 border-r border-b border-neutral-200 ${isActive ? 'bg-primary-50' : ''}`}>
                                    {student.regNo}
                                </td>

                                {/* Student Name - Sticky */}
                                <td className={`font-medium px-2 p-0 border-r border-b border-neutral-200 sticky left-0 group-hover:bg-neutral-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] ${isActive ? 'bg-primary-50' : 'bg-white'}`}>
                                    {student.lastName}, {student.firstName} {student.middleName || ''}
                                </td>

                                {/* CA1 */}
                                <td className={`p-0 border-r border-b border-neutral-200 ${isActive && activeCell?.col === 0 ? 'bg-white' : 'bg-neutral-50'}`}>
                                    <input
                                        type="number"
                                        className="w-full h-full px-2 py-1 text-center bg-transparent border-none focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none"
                                        value={student.ca1 || ''}
                                        onChange={(e) => handleScoreChange(e, student.studentId, 'ca1', subject.ca1MaxScore)}
                                        onFocus={() => setActiveCell({ row: rowIndex, col: 0 })}
                                        onKeyDown={(e) => handleKeyDown(e, rowIndex, 0)}
                                        placeholder="-"
                                        min={0}
                                        max={subject.ca1MaxScore}
                                        disabled={readOnly || student.status === 'SUBMITTED'}
                                        ref={(el) => {
                                            if (isActive && activeCell?.col === 0 && el) {
                                                el.focus()
                                            }
                                        }}
                                    />
                                </td>

                                {/* CA2 */}
                                <td className={`p-0 border-r border-b border-neutral-200 ${isActive && activeCell?.col === 1 ? 'bg-white' : 'bg-neutral-50'}`}>
                                    <input
                                        type="number"
                                        className="w-full h-full px-2 py-1 text-center bg-transparent border-none focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none"
                                        value={student.ca2 || ''}
                                        onChange={(e) => handleScoreChange(e, student.studentId, 'ca2', subject.ca2MaxScore)}
                                        onFocus={() => setActiveCell({ row: rowIndex, col: 1 })}
                                        onKeyDown={(e) => handleKeyDown(e, rowIndex, 1)}
                                        placeholder="-"
                                        min={0}
                                        max={subject.ca2MaxScore}
                                        disabled={readOnly || student.status === 'SUBMITTED'}
                                        ref={(el) => {
                                            if (isActive && activeCell?.col === 1 && el) {
                                                el.focus()
                                            }
                                        }}
                                    />
                                </td>

                                {/* CA3 */}
                                <td className={`p-0 border-r border-b border-neutral-200 ${isActive && activeCell?.col === 2 ? 'bg-white' : 'bg-neutral-50'}`}>
                                    <input
                                        type="number"
                                        className="w-full h-full px-2 py-1 text-center bg-transparent border-none focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none"
                                        value={student.ca3 || ''}
                                        onChange={(e) => handleScoreChange(e, student.studentId, 'ca3', subject.ca3MaxScore)}
                                        onFocus={() => setActiveCell({ row: rowIndex, col: 2 })}
                                        onKeyDown={(e) => handleKeyDown(e, rowIndex, 2)}
                                        placeholder="-"
                                        min={0}
                                        max={subject.ca3MaxScore}
                                        disabled={readOnly || student.status === 'SUBMITTED'}
                                        ref={(el) => {
                                            if (isActive && activeCell?.col === 2 && el) {
                                                el.focus()
                                            }
                                        }}
                                    />
                                </td>

                                {/* Exam */}
                                <td className={`p-0 border-r border-b border-neutral-200 font-semibold ${isActive && activeCell?.col === 3 ? 'bg-white' : 'bg-neutral-50'}`}>
                                    <input
                                        type="number"
                                        className="w-full h-full px-2 py-1 text-center bg-transparent border-none focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none"
                                        value={student.exam || ''}
                                        onChange={(e) => handleScoreChange(e, student.studentId, 'exam', subject.examMaxScore)}
                                        onFocus={() => setActiveCell({ row: rowIndex, col: 3 })}
                                        onKeyDown={(e) => handleKeyDown(e, rowIndex, 3)}
                                        placeholder="-"
                                        min={0}
                                        max={subject.examMaxScore}
                                        disabled={readOnly || student.status === 'SUBMITTED'}
                                        ref={(el) => {
                                            if (isActive && activeCell?.col === 3 && el) {
                                                el.focus()
                                            }
                                        }}
                                    />
                                </td>

                                {/* Total */}
                                <td className="bg-primary-50 text-center font-bold text-primary-900 p-0 border-r border-b border-neutral-200">
                                    {student.calculatedTotal > 0 ? student.calculatedTotal : '-'}
                                </td>

                                {/* Grade */}
                                <td className="text-center p-0 border-r border-b border-neutral-200">
                                    <span className={getGradeColorClass(student.calculatedGrade)}>
                                        {student.calculatedTotal > 0 ? student.calculatedGrade : '-'}
                                    </span>
                                </td>

                                {/* Position */}
                                <td className="text-center text-neutral-500 p-0 border-b border-neutral-200">
                                    {student.calculatedTotal > 0 ? getOrdinalSuffix(position) : '-'}
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
