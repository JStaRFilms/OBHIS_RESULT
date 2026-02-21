'use client'

// Affective Domain Assessment Form
import { useState, useCallback } from 'react'
import type { AffectiveDomain, AffectiveRating } from '../types'
import { AFFECTIVE_TRAITS } from '../types'

interface AffectiveFormProps {
    studentId: string
    initialData?: AffectiveDomain | null
    onSave: (studentId: string, traits: AffectiveDomain) => Promise<void>
    readOnly?: boolean
}

const RATINGS: AffectiveRating[] = [5, 4, 3, 2, 1]

const RATING_LABELS: Record<AffectiveRating, string> = {
    5: 'Excellent',
    4: 'Very Good',
    3: 'Good',
    2: 'Fair',
    1: 'Poor',
}

export function AffectiveForm({
    studentId,
    initialData,
    onSave,
    readOnly = false
}: AffectiveFormProps) {
    const [traits, setTraits] = useState<AffectiveDomain>(initialData || {})
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    const handleRatingChange = useCallback((traitKey: string, rating: AffectiveRating) => {
        setTraits(prev => ({
            ...prev,
            [traitKey]: rating,
        }))
        setSaved(false)
    }, [])

    const handleSave = async () => {
        setSaving(true)
        try {
            await onSave(studentId, traits)
            setSaved(true)
        } catch (error) {
            console.error('Failed to save affective domain:', error)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="bg-white rounded-lg border border-neutral-200 p-6">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-neutral-900">Affective Domain</h3>
                <p className="text-sm text-neutral-500">Rate each trait from 1 (Poor) to 5 (Excellent)</p>
            </div>

            <div className="space-y-4">
                {AFFECTIVE_TRAITS.map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between py-2 border-b border-neutral-100 last:border-0">
                        <span className="text-sm font-medium text-neutral-700">{label}</span>
                        <div className="flex gap-2">
                            {RATINGS.map(rating => {
                                const isSelected = traits[key as keyof AffectiveDomain] === rating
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
                        {saving ? 'Saving...' : 'Save Ratings'}
                    </button>
                </div>
            )}
        </div>
    )
}
