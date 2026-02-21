'use client'

// Psychomotor Skills Assessment Form
import { useState, useCallback } from 'react'
import type { PsychomotorSkills, PsychomotorRating } from '../types'
import { PSYCHOMOTOR_SKILLS } from '../types'

interface PsychomotorFormProps {
    studentId: string
    initialData?: PsychomotorSkills | null
    onSave: (studentId: string, skills: PsychomotorSkills) => Promise<void>
    readOnly?: boolean
}

const RATINGS: PsychomotorRating[] = ['A', 'B', 'C', 'D', 'E']

const RATING_LABELS: Record<PsychomotorRating, string> = {
    A: 'Excellent',
    B: 'Very Good',
    C: 'Good',
    D: 'Fair',
    E: 'Poor',
}

export function PsychomotorForm({
    studentId,
    initialData,
    onSave,
    readOnly = false
}: PsychomotorFormProps) {
    const [skills, setSkills] = useState<PsychomotorSkills>(initialData || {})
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    const handleRatingChange = useCallback((skillKey: string, rating: PsychomotorRating) => {
        setSkills(prev => ({
            ...prev,
            [skillKey]: rating,
        }))
        setSaved(false)
    }, [])

    const handleSave = async () => {
        setSaving(true)
        try {
            await onSave(studentId, skills)
            setSaved(true)
        } catch (error) {
            console.error('Failed to save psychomotor skills:', error)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="bg-white rounded-lg border border-neutral-200 p-6">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-neutral-900">Psychomotor Skills</h3>
                <p className="text-sm text-neutral-500">Rate each skill from A (Excellent) to E (Poor)</p>
            </div>

            <div className="space-y-4">
                {PSYCHOMOTOR_SKILLS.map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between py-2 border-b border-neutral-100 last:border-0">
                        <span className="text-sm font-medium text-neutral-700">{label}</span>
                        <div className="flex gap-2">
                            {RATINGS.map(rating => {
                                const isSelected = skills[key as keyof PsychomotorSkills] === rating
                                return (
                                    <button
                                        key={rating}
                                        type="button"
                                        disabled={readOnly}
                                        onClick={() => handleRatingChange(key, rating)}
                                        className={`
                      w-8 h-8 rounded-full text-sm font-medium transition-colors
                      ${isSelected
                                                ? 'bg-primary-600 text-white'
                                                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                                            }
                      ${readOnly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}
                    `}
                                        title={RATING_LABELS[rating]}
                                    >
                                        {rating}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {!readOnly && (
                <div className="mt-6 flex items-center justify-between">
                    <div className="text-sm text-neutral-500">
                        {saved && <span className="text-green-600">✓ Saved</span>}
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? 'Saving...' : 'Save Skills'}
                    </button>
                </div>
            )}
        </div>
    )
}
