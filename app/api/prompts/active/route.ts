import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/database/db";
import { users, prompts } from "@/database/schema";
import { eq, and } from "drizzle-orm";

async function getUserId(session: any) {
    if (!session?.user?.email) return null;
    const user = await db
        .select()
        .from(users)
        .where(eq(users.email, session.user.email))
        .limit(1);
    return user[0]?.id || null;
}

// GET the active prompt for the logged-in user
export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);
    const userId = await getUserId(session);

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const [result] = await db
            .select()
            .from(prompts)
            .where(and(eq(prompts.userId, userId), eq(prompts.isActive, true)))
            .limit(1);

        if (!result) {
            return NextResponse.json(null);
        }

        return NextResponse.json({
            id: result.id,
            name: result.name || "",
            prompt: result.prompt,
            is_active: result.isActive || false,
        });
    } catch (error) {
        console.error("Database error:", error);
        return NextResponse.json({ error: "Database error" }, { status: 500 });
    }
}
