'use client'

// Client component for the approval queue with interactive features
import { useState } from 'react'
import type { ApprovalQueueItem } from '@/features/results/approval.service'

interface ApprovalQueueClientProps {
    items: ApprovalQueueItem[]
}

// Format relative time
function formatRelativeTime(date: Date | null): string {
    if (!date) return '-'

    const now = new Date()
    const then = new Date(date)
    const diffMs = now.getTime() - then.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} mins ago`
    if (diffHours < 24) return `${diffHours} hours ago`
    if (diffDays < 7) return `${diffDays} days ago`
    return then.toLocaleDateString()
}

// Get status badge component
function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        SUBMITTED: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        APPROVED: 'bg-green-50 text-green-700 border-green-100',
        REJECTED: 'bg-red-50 text-red-700 border-red-100',
        DRAFT: 'bg-neutral-100 text-neutral-600 border-neutral-200',
    }

    const labels: Record<string, string> = {
        SUBMITTED: 'Pending',
        APPROVED: 'Approved',
        REJECTED: 'Returned',
        DRAFT: 'Draft',
    }

    return (
        <span className={`px-2 py-1 rounded-full text-xs font-bold border ${styles[status] || styles.DRAFT}`}>
            {labels[status] || status}
        </span>
    )
}

export function ApprovalQueueClient({ items: initialItems }: ApprovalQueueClientProps) {
    const [items, setItems] = useState(initialItems)
    const [actionLoading, setActionLoading] = useState<string | null>(null)
    const [rejectModal, setRejectModal] = useState<{ id: string; termId: string; className: string; subjectId: string } | null>(null)
    const [rejectReason, setRejectReason] = useState('')
    const [error, setError] = useState<string | null>(null)

    // Handle approve action
    const handleApprove = async (item: ApprovalQueueItem) => {
        const key = `${item.className}-${item.subjectId}`
        setActionLoading(key)
        setError(null)

        try {
            const response = await fetch('/api/admin/results/approve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    termId: item.termId,
                    className: item.className,
                    subjectId: item.subjectId,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to approve')
            }

            // Update local state
            setItems(prev => prev.map(i =>
                i.className === item.className && i.subjectId === item.subjectId
                    ? { ...i, status: 'APPROVED' }
                    : i
            ))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to approve')
        } finally {
            setActionLoading(null)
        }
    }

    // Handle reject action
    const handleReject = async () => {
        if (!rejectModal || !rejectReason.trim()) return

        setActionLoading(`reject-${rejectModal.id}`)
        setError(null)

        try {
            const response = await fetch('/api/admin/results/reject', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    termId: rejectModal.termId,
                    className: rejectModal.className,
                    subjectId: rejectModal.subjectId,
                    reason: rejectReason,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to reject')
            }

            // Update local state
            setItems(prev => prev.map(i =>
                i.className === rejectModal.className && i.subjectId === rejectModal.subjectId
                    ? { ...i, status: 'REJECTED', rejectionReason: rejectReason }
                    : i
            ))

            setRejectModal(null)
            setRejectReason('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to reject')
        } finally {
            setActionLoading(null)
        }
    }

    return (
        <>
            <div className="bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-neutral-200 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-neutral-900">Submission Queue</h3>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 border-b border-red-100 text-red-700 text-sm">
                        {error}
                    </div>
                )}

                {items.length === 0 ? (
                    <div className="p-8 text-center text-neutral-500">
                        No submissions found. Teachers need to submit scores first.
                    </div>
                ) : (
                    <table className="w-full text-sm text-left">
                        <thead className="bg-neutral-50 text-neutral-500 border-b border-neutral-200">
                            <tr>
                                <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Class</th>
                                <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Subject</th>
                                <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Teacher</th>
                                <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Submitted</th>
                                <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs">Status</th>
                                <th className="px-6 py-3 font-medium uppercase tracking-wider text-xs text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                            {items.map((item) => {
                                const key = `${item.className}-${item.subjectId}`
                                const isLoading = actionLoading === key || actionLoading === `reject-${key}`
                                const isPending = item.status === 'SUBMITTED'
                                const isApproved = item.status === 'APPROVED'
                                const isRejected = item.status === 'REJECTED'

                                return (
                                    <tr
                                        key={key}
                                        className={`hover:bg-neutral-50 transition-colors ${isPending ? 'bg-yellow-50/30' : ''}`}
                                    >
                                        <td className="px-6 py-4 font-medium text-neutral-900">{item.className}</td>
                                        <td className="px-6 py-4">{item.subjectName}</td>
                                        <td className="px-6 py-4 text-neutral-600">{item.teacherName}</td>
                                        <td className="px-6 py-4 text-xs text-neutral-500">
                                            {formatRelativeTime(item.submittedAt)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={item.status} />
                                            {isRejected && item.rejectionReason && (
                                                <span className="ml-2 text-xs text-red-600" title={item.rejectionReason}>
                                                    ⚠️
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {isPending && (
                                                <div className="flex justify-end gap-2">
                                                    <a
                                                        href={`/admin/results/review/${item.termId}/${encodeURIComponent(item.className)}/${item.subjectId}`}
                                                        className="text-primary-600 hover:text-primary-900 font-medium text-sm"
                                                    >
                                                        Review
                                                    </a>
                                                    <button
                                                        onClick={() => handleApprove(item)}
                                                        disabled={isLoading}
                                                        className="text-green-600 hover:text-green-900 font-medium text-sm disabled:opacity-50"
                                                    >
                                                        {isLoading ? 'Processing...' : 'Approve'}
                                                    </button>
                                                    <button
                                                        onClick={() => setRejectModal({
                                                            id: key,
                                                            termId: item.termId,
                                                            className: item.className,
                                                            subjectId: item.subjectId,
                                                        })}
                                                        disabled={isLoading}
                                                        className="text-red-600 hover:text-red-900 font-medium text-sm disabled:opacity-50"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}
                                            {isApproved && (
                                                <span className="text-neutral-400 text-xs italic">Locked</span>
                                            )}
                                            {isRejected && (
                                                <span className="text-neutral-400 text-xs italic">Re-submit requested</span>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Reject Modal */}
            {rejectModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="p-4 border-b border-neutral-200">
                            <h3 className="font-bold text-neutral-900">Reject Submission</h3>
                            <p className="text-sm text-neutral-500 mt-1">
                                Please provide a reason for rejection. This will be sent to the teacher.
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
                                    setRejectModal(null)
                                    setRejectReason('')
                                }}
                                className="px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={rejectReason.length < 10 || actionLoading?.startsWith('reject')}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {actionLoading?.startsWith('reject') ? 'Processing...' : 'Reject Submission'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
