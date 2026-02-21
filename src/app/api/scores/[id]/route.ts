// API Route: /api/scores/[id]
// Deprecated: Use Convex queries and mutations instead

import { NextRequest, NextResponse } from 'next/server'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    return NextResponse.json({
        error: 'This endpoint is deprecated. Use Convex queries instead.',
        message: 'Score management is now handled by Convex functions.'
    }, { status: 410 })
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    return NextResponse.json({
        error: 'This endpoint is deprecated. Use Convex mutations instead.',
        message: 'Score management is now handled by Convex functions.'
    }, { status: 410 })
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    return NextResponse.json({
        error: 'This endpoint is deprecated. Use Convex mutations instead.',
        message: 'Score management is now handled by Convex functions.'
    }, { status: 410 })
}
