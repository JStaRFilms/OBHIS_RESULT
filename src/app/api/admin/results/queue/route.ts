// API Route: GET /api/admin/results/queue
// Deprecated: Use Convex queries instead

import { NextResponse } from 'next/server'

export async function GET() {
    return NextResponse.json({
        error: 'This endpoint is deprecated. Use Convex queries instead.',
        message: 'Result queue is now handled by Convex functions.'
    }, { status: 410 })
}
