import { NextRequest, NextResponse } from "next/server";

// GET - Get all parents
export async function GET() {
    try {
        return NextResponse.json({
            message: "Use Convex client to fetch parents - api.parents:getAll"
        });
    } catch (error) {
        console.error("Error fetching parents:", error);
        return NextResponse.json({ error: "Failed to fetch parents" }, { status: 500 });
    }
}

// POST - Create a new parent
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        return NextResponse.json({
            message: "Parent creation should be handled via Convex",
            received: body
        });
    } catch (error) {
        console.error("Error creating parent:", error);
        return NextResponse.json({ error: "Failed to create parent" }, { status: 500 });
    }
}
