import { NextRequest, NextResponse } from "next/server";

// GET - Get system config
export async function GET() {
    try {
        // This endpoint returns a message directing to use Convex client
        return NextResponse.json({
            message: "Use Convex client to fetch config - api.systemConfig:getAll"
        });
    } catch (error) {
        console.error("Error fetching settings:", error);
        return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
    }
}

// POST - Update system config
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Settings update should be handled via Convex
        return NextResponse.json({
            message: "Settings update should be handled via Convex",
            received: body
        });
    } catch (error) {
        console.error("Error updating settings:", error);
        return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
    }
}
