// API Route: /api/parents
// Deprecated: Use Convex queries and mutations instead

import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
    return NextResponse.json({
        error: 'This endpoint is deprecated. Use Convex queries instead.',
        message: 'Parent management is now handled by Convex functions.'
    }, { status: 410 })
}

export async function POST(request: NextRequest) {
    return NextResponse.json({
        error: 'This endpoint is deprecated. Use Convex mutations instead.',
        message: 'Parent management is now handled by Convex functions.'
    }, { status: 410 })
}
