import { NextRequest, NextResponse } from "next/server";

// GET - Get all teachers
export async function GET() {
    try {
        return NextResponse.json({
            message: "Use Convex client to fetch teachers - api.teachers:getAll"
        });
    } catch (error) {
        console.error("Error fetching teachers:", error);
        return NextResponse.json({ error: "Failed to fetch teachers" }, { status: 500 });
    }
}

// POST - Create a new teacher
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        return NextResponse.json({
            message: "Teacher creation should be handled via Convex",
            received: body
        });
    } catch (error) {
        console.error("Error creating teacher:", error);
        return NextResponse.json({ error: "Failed to create teacher" }, { status: 500 });
    }
}
