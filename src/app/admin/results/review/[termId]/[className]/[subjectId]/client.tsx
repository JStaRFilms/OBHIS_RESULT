'use client'

// Client component for subject review with approve/reject actions
import { useState } from 'react'
import { SubjectReviewGrid } from '@/features/results/components/SubjectReviewGrid'
import type { SubjectReviewResponse } from '@/features/results/approval.service'

interface SubjectReviewClientProps {
    reviewData: SubjectReviewResponse
    adminId: string
}

export function SubjectReviewClient({ reviewData, adminId }: SubjectReviewClientProps) {
    const [status, setStatus] = useState(reviewData.status)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [showRejectModal, setShowRejectModal] = useState(false)
    const [rejectReason, setRejectReason] = useState('')

    const canAct = status === 'SUBMITTED'

    // Handle approve
    const handleApprove = async () => {
        setIsLoading(true)
        setError(null)

        try {
            const response = await fetch('/api/admin/results/approve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    termId: reviewData.context.termId,
                    className: reviewData.context.className,
                    subjectId: reviewData.context.subjectId,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to approve')
            }

            setStatus('APPROVED')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to approve')
        } finally {
            setIsLoading(false)
        }
    }

    // Handle reject
    const handleReject = async () => {
        if (!rejectReason.trim() || rejectReason.length < 10) return

        setIsLoading(true)
        setError(null)

        try {
            const response = await fetch('/api/admin/results/reject', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    termId: reviewData.context.termId,
                    className: reviewData.context.className,
                    subjectId: reviewData.context.subjectId,
                    reason: rejectReason,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to reject')
            }

            setStatus('REJECTED')
            setShowRejectModal(false)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to reject')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* Error Alert */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                    {error}
                </div>
            )}

            {/* Action Bar */}
            {canAct && (
                <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-medium text-neutral-900">Review Actions</h3>
                            <p className="text-sm text-neutral-500">
                                Review the scores below and approve or reject this submission.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowRejectModal(true)}
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-300 rounded-lg hover:bg-red-50 disabled:opacity-50"
                            >
                                Reject
                            </button>
                            <button
                                onClick={handleApprove}
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50"
                            >
                                {isLoading ? 'Processing...' : 'Approve'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Status Banner */}
            {status === 'APPROVED' && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <div>
                        <div className="font-medium text-green-800">Approved</div>
                        <div className="text-sm text-green-600">This submission has been approved and scores are locked.</div>
                    </div>
                </div>
            )}

            {status === 'REJECTED' && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <div>
                        <div className="font-medium text-red-800">Rejected</div>
                        <div className="text-sm text-red-600">This submission has been returned to the teacher for revision.</div>
                    </div>
                </div>
            )}

            {/* Score Grid */}
            <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-6">
                <h3 className="font-bold text-neutral-900 mb-4">Score Details</h3>
                <SubjectReviewGrid
                    students={reviewData.students}
                    statistics={reviewData.statistics}
                />
            </div>

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="p-4 border-b border-neutral-200">
                            <h3 className="font-bold text-neutral-900">Reject Submission</h3>
                            <p className="text-sm text-neutral-500 mt-1">
                                Please provide a reason for rejection. This will be sent to {reviewData.teacher.name}.
                            </p>
                        </div>
                        <div className="p-4">
                            <textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="Enter rejection reason (min 10 characters)..."
                                className="w-full h-32 px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                                minLength={10}
                            />
                        </div>
                        <div className="p-4 border-t border-neutral-200 flex justify-end gap-2">
                            <button
                                onClick={() => {
                                    setShowRejectModal(false)
                                    setRejectReason('')
                                }}
                                className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={rejectReason.length < 10 || isLoading}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Processing...' : 'Reject Submission'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
