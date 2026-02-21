'use client'

// Teacher Comments Component
import { useState, useCallback } from 'react'

interface TeacherCommentsProps {
    studentId: string
    studentName: string
    initialComment?: string | null
    onSave: (studentId: string, comment: string) => Promise<void>
    readOnly?: boolean
}

const MAX_LENGTH = 500

export function TeacherComments({
    studentId,
    studentName,
    initialComment,
    onSave,
    readOnly = false
}: TeacherCommentsProps) {
    const [comment, setComment] = useState(initialComment || '')
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value
        if (value.length <= MAX_LENGTH) {
            setComment(value)
            setSaved(false)
        }
    }, [])

    const handleSave = async () => {
        setSaving(true)
        try {
            await onSave(studentId, comment)
            setSaved(true)
        } catch (error) {
            console.error('Failed to save comment:', error)
        } finally {
            setSaving(false)
        }
    }

    const characterCount = comment.length
    const remainingChars = MAX_LENGTH - characterCount

    return (
        <div className="bg-white rounded-lg border border-neutral-200 p-6">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-neutral-900">Teacher's Comment</h3>
                <p className="text-sm text-neutral-500">Write a comment for {studentName}</p>
            </div>

            <div className="space-y-4">
                <div className="relative">
                    <textarea
                        value={comment}
                        onChange={handleChange}
                        disabled={readOnly}
                        placeholder="Enter your comment about the student's performance..."
                        className={`
              w-full h-32 px-4 py-3 text-sm border border-neutral-300 rounded-md
              focus:ring-2 focus:ring-primary-500 focus:border-primary-500
              resize-none transition-colors
              ${readOnly ? 'bg-neutral-50 cursor-not-allowed' : 'bg-white'}
            `}
                    />
                    <div className={`absolute bottom-2 right-2 text-xs ${remainingChars < 50 ? 'text-orange-500' : 'text-neutral-400'}`}>
                        {remainingChars} characters remaining
                    </div>
                </div>

                {!readOnly && (
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-neutral-500">
                            {saved && <span className="text-green-600">✓ Saved</span>}
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={saving || !comment.trim()}
                            className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {saving ? 'Saving...' : 'Save Comment'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
