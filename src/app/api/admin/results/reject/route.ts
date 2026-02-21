// API Route: POST /api/admin/results/reject
// Deprecated: Use Convex mutations instead

import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    return NextResponse.json({
        error: 'This endpoint is deprecated. Use Convex mutations for result rejection.',
        message: 'Result rejection is now handled by Convex functions.'
    }, { status: 410 })
}

export async function GET() {
    return NextResponse.json({
        error: 'This endpoint is deprecated. Use Convex queries instead.',
        message: 'Result rejection is now handled by Convex functions.'
    }, { status: 410 })
}
