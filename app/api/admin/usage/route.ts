import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/database/db";
import { userModelUsage } from "@/database/schema";
import { desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (session?.user?.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    try {
        const usageData = await db
            .select()
            .from(userModelUsage)
            .orderBy(desc(userModelUsage.createdAt));

        return NextResponse.json({ usage: usageData });
    } catch (error) {
        console.error("Database error fetching usage:", error);
        return NextResponse.json({ error: "Database error" }, { status: 500 });
    }
}
